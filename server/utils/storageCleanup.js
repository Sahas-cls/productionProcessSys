const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");
const { Op } = require("sequelize");
const db = require("../models");
const b2Storage = require("./b2Storage");

// Removes stored files after the records that used them are deleted.
//
// Storage can't take part in a database transaction, so a file is only noted
// here before the commit and removed after it. Every file is checked first: if
// any record still uses it, because the deletion failed or another record
// shares it, the file stays. The list is kept on disk, so a failed removal is
// tried again later, also after a restart.
//
// The extension is not .json, because nodemon restarts the server for those.
const FILE =
  process.env.STORAGE_CLEANUP_FILE ||
  path.join(__dirname, "../temp/storage-cleanup.queue");
const MINUTE = 60 * 1000;
// Wait after each failed attempt. The last one repeats
const RETRY_MINUTES = [1, 5, 30, 120, 720, 1440];
// Longer than a deletion takes. Used when the server stops before start()
const COMMIT_WAIT = MINUTE;

// Every column that holds the address of a stored file
const FILE_COLUMNS = [
  ["StyleMedia", "media_url"],
  ["SubOperationMedia", "media_url"],
  ["SubOperationImages", "image_url"],
  ["SubOperationTechPack", "tech_pack_url"],
  ["SubOperationFolder", "folder_url"],
  ["HelperImage", "image_url"],
  ["HelperVideo", "video_url"],
  ["AttachmentMedia", "media_url"],
  ["JigOperationMedia", "media_url"],
  ["SpecialVideos", "media_url"],
];

const read = () => {
  if (!fs.existsSync(FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch (error) {
    // Keep the unreadable list for a person to look at
    const copy = `${FILE}.unreadable-${Date.now()}`;
    fs.renameSync(FILE, copy);
    console.error(`Storage cleanup: list moved to ${copy}:`, error.message);
    return [];
  }
};

let jobs = read();
let timer = null;
let running = null;

const save = () => {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(`${FILE}.tmp`, JSON.stringify(jobs, null, 2));
  fs.renameSync(`${FILE}.tmp`, FILE);
};

const isUsed = async ({ filePath, fileId }) => {
  for (const [model, column] of FILE_COLUMNS) {
    const count = await db[model].count({
      where: {
        [Op.or]: [
          { [column]: filePath },
          ...(fileId ? [{ b2_file_id: fileId }] : []),
        ],
      },
    });
    if (count > 0) return true;
  }
  return false;
};

const removeFile = async ({ filePath, fileId }) => {
  await b2Storage.authorize();
  if (!fileId) return b2Storage.deleteFileByPath(filePath);
  try {
    return await b2Storage.deleteFile(fileId, filePath);
  } catch (error) {
    // Already gone, which is the result we want
    if (error.response?.data?.code === "file_not_present") return null;
    throw error;
  }
};

const handleJob = async (job) => {
  try {
    if (await isUsed(job)) {
      console.log(`Storage cleanup: kept ${job.filePath}, still in use`);
    } else {
      await removeFile(job);
      console.log(`Storage cleanup: removed ${job.filePath} (${job.reason})`);
    }
    jobs = jobs.filter(({ id }) => id !== job.id);
  } catch (error) {
    const wait =
      RETRY_MINUTES[Math.min(job.attempts, RETRY_MINUTES.length - 1)];
    job.attempts += 1;
    job.lastError = error.message;
    job.nextTry = Date.now() + wait * MINUTE;
    console.error(
      `Storage cleanup: attempt ${job.attempts} failed for ${job.filePath}, next in ${wait} min:`,
      error.message,
    );
  }
  save();
};

const schedule = () => {
  clearTimeout(timer);
  if (!jobs.length) return;
  const next = Math.min(...jobs.map(({ nextTry }) => nextTry));
  timer = setTimeout(run, Math.max(0, next - Date.now()));
  timer.unref();
};

const processDue = async () => {
  let job;
  while ((job = jobs.find(({ nextTry }) => nextTry <= Date.now()))) {
    await handleJob(job);
  }
};

// One at a time, so a file is never handled twice
const run = () => {
  running ??= processDue()
    .catch((error) => console.error("Storage cleanup stopped:", error))
    .finally(() => {
      running = null;
      schedule();
    });
  return running;
};

// Call inside the transaction, before the commit. If the list can't be saved
// this throws, so the deletion is rolled back and nothing is lost.
// files: [{ filePath, fileId }]. Returns start(), to call after the commit.
exports.add = (files, reason) => {
  const added = files.map(({ filePath, fileId }) => ({
    id: randomUUID(),
    filePath,
    fileId: fileId || null,
    reason,
    attempts: 0,
    nextTry: Date.now() + COMMIT_WAIT,
  }));
  const before = jobs;
  jobs = [...jobs, ...added];
  try {
    if (added.length) save();
  } catch (error) {
    jobs = before;
    throw error;
  }
  schedule();

  return () => {
    for (const job of added) job.nextTry = Date.now();
    run();
  };
};

// Continue with what was left when the server stopped
schedule();
