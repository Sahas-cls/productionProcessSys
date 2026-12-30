import { useCallback, useEffect, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import axios from "axios";
import {
  LuCircleAlert,
  LuCircleCheck,
  LuFolder,
  LuImage,
  LuLoaderCircle,
  LuRotateCw,
  LuUpload,
  LuVideo,
  LuX,
} from "react-icons/lu";
import Modal from "./ui/Modal";
import UploadProgress from "./ui/UploadProgress";
import { authConfig } from "../data/folderKinds";
import { formatFileSize, getErrorMessage } from "../utils/format";
import { toastSuccess } from "../utils/dialogs";
import { trackUpload, UPLOAD_START } from "../utils/uploadProgress";

// Browsers can show these, and the server accepts them
const EXTENSIONS = {
  video: [".mp4", ".m4v", ".webm", ".mov"],
  image: [".jpg", ".jpeg", ".png", ".webp", ".gif"],
};
// The database refuses a larger file, after it was sent completely
const MAX_MB = 500;
const MAX_BYTES = MAX_MB * 1024 * 1024;
const NAME_PATTERN = /^[a-zA-Z0-9\s\-_.]+$/;

const getNameError = (name) => {
  if (name.trim().length < 3) return "Use at least 3 characters";
  if (name.length > 100) return "Use 100 characters or fewer";
  if (!NAME_PATTERN.test(name)) {
    return "Use only letters, numbers, spaces and - _ .";
  }
  return "";
};

const getFileExtension = (name) => name.match(/\.[^/.]+$/)?.[0] ?? "";

// Why a file can't be uploaded, or nothing
const getFileError = ({ name, type, size }) => {
  const extensions = EXTENSIONS[type.split("/")[0]] ?? [];
  if (!extensions.includes(getFileExtension(name).toLowerCase())) {
    return "file type not supported";
  }
  if (!size) return "the file is empty";
  if (size > MAX_BYTES) return `larger than ${MAX_MB} MB`;
};

const isSameFile = (a, b) =>
  a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

let nextId = 0;
// status: ready | uploading | saving | done | failed
const createEntry = (file) => ({
  id: ++nextId,
  file,
  isVideo: file.type.startsWith("video/"),
  name: file.name.replace(/\.[^/.]+$/, ""),
  status: "ready",
  percent: 0,
});

const splitFiles = (files) => ({
  entries: files.filter((file) => !getFileError(file)).map(createEntry),
  rejected: files
    .filter(getFileError)
    .map((file) => `${file.name} (${getFileError(file)})`),
});

// Picture of a file on this device
const LocalPreview = ({ entry: { file, isVideo } }) => {
  const [url, setUrl] = useState(null);
  const [hasFailed, setHasFailed] = useState(false);
  const Icon = isVideo ? LuVideo : LuImage;

  useEffect(() => {
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);

  const media = {
    className: "absolute inset-0 h-full w-full object-cover",
    onError: () => setHasFailed(true),
  };
  return (
    <span className="relative flex aspect-video w-24 shrink-0 items-center justify-center self-start overflow-hidden rounded-md bg-gray-100 text-gray-600 sm:w-28">
      <Icon size={18} />
      {url &&
        !hasFailed &&
        (isVideo ? (
          // A moment after the start, or phones show nothing
          <video {...media} src={`${url}#t=0.1`} muted playsInline preload="metadata" />
        ) : (
          <img {...media} src={url} alt="" />
        ))}
      <span
        className={`absolute bottom-1 left-1 rounded px-1.5 text-[11px] font-semibold leading-4 text-white ${
          isVideo ? "bg-blue-600" : "bg-cyan-700"
        }`}
      >
        {isVideo ? "Video" : "Image"}
      </span>
    </span>
  );
};

const FileRow = ({
  entry,
  isBusy,
  onRename,
  onRemove,
  onRetry,
}) => {
  const nameError = getNameError(entry.name);
  const isEditable = entry.status === "ready" || entry.status === "failed";
  const isActive = entry.status === "uploading" || entry.status === "saving";

  return (
    <li className="flex gap-3 rounded-lg border border-gray-200 p-3">
      <LocalPreview entry={entry} />
      <div className="min-w-0 flex-1">
        {isEditable ? (
          <input
            type="text"
            value={entry.name}
            aria-label={`Name for ${entry.file.name}`}
            aria-invalid={Boolean(nameError)}
            disabled={isBusy}
            onChange={(event) => onRename(entry.id, event.target.value)}
            className="form-input form-input-sm"
          />
        ) : (
          <p className="truncate font-medium text-gray-900">{entry.name}</p>
        )}
        {isEditable && nameError && (
          <p className="mt-1 text-xs text-red-600">{nameError}</p>
        )}
        <p className="mt-1 truncate text-xs text-gray-500">
          {entry.file.name} · {formatFileSize(entry.file.size)}
        </p>
        {isActive && (
          <UploadProgress
            name={entry.name}
            percent={entry.percent}
            timeLeft={entry.timeLeft}
            isSaving={entry.status === "saving"}
          />
        )}
        {entry.status === "done" && (
          <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-green-700">
            <LuCircleCheck size={14} /> Uploaded
          </p>
        )}
        {entry.status === "failed" && (
          <p
            role="alert"
            className="mt-1 flex items-start gap-1.5 text-xs text-red-600"
          >
            <LuCircleAlert size={14} className="mt-px shrink-0" />
            <span>Upload failed. {entry.error}</span>
          </p>
        )}
      </div>
      {entry.status === "failed" && (
        <button
          type="button"
          className="btn btn-secondary btn-sm self-start"
          disabled={isBusy}
          onClick={() => onRetry(entry.id)}
        >
          <LuRotateCw size={14} />
          Retry
        </button>
      )}
      {isEditable && (
        <button
          type="button"
          className="icon-btn self-start disabled:opacity-40"
          aria-label={`Remove ${entry.file.name}`}
          title="Remove"
          disabled={isBusy}
          onClick={() => onRemove(entry.id)}
        >
          <LuX size={16} />
        </button>
      )}
    </li>
  );
};

// Uploads photos and videos to a folder, one request per file.
// Pass `folders` when the folder still has to be chosen, or `folderId` when it is known.
const UploadDialog = ({
  kind,
  folderId,
  folderName,
  folders,
  initialFiles = [],
  onUploaded,
  onClose,
}) => {
  const [initial] = useState(() => splitFiles(initialFiles));
  const [entries, setEntries] = useState(initial.entries);
  const [rejected, setRejected] = useState(initial.rejected);
  const [targetFolder, setTargetFolder] = useState(folderId ?? "");
  const [description, setDescription] = useState("");
  const [showErrors, setShowErrors] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  // Stops a second click before the button is disabled
  const isSending = useRef(false);
  const { noun } = kind;

  const updateEntry = (id, changes) =>
    setEntries((current) =>
      current.map((entry) =>
        entry.id === id ? { ...entry, ...changes } : entry,
      ),
    );

  const addFiles = useCallback((files) => {
    const next = splitFiles(files);
    // Choosing a file again does not upload it twice
    setEntries((current) => [
      ...current,
      ...next.entries.filter(
        ({ file }) => !current.some((entry) => isSameFile(entry.file, file)),
      ),
    ]);
    setRejected(next.rejected);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (accepted, refused) =>
      addFiles([...accepted, ...refused.map(({ file }) => file)]),
    disabled: isBusy,
  });

  // Warn before the tab is closed in the middle of an upload
  useEffect(() => {
    if (!isBusy) return;
    const warn = (event) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isBusy]);

  const uploadEntry = async (entry) => {
    updateEntry(entry.id, {
      status: "uploading",
      ...UPLOAD_START,
      error: "",
    });
    const formData = new FormData();
    // The server stores the name that comes with the file
    const name = entry.name.trim();
    formData.append(
      "attachment",
      entry.file,
      `${name}${getFileExtension(entry.file.name)}`,
    );
    formData.append("fileName", name);
    formData.append("folderName", targetFolder);
    formData.append("description", description);
    formData.append("mediaType", entry.isVideo ? "video" : "image");

    const config = authConfig();
    try {
      await axios.post(kind.upload, formData, {
        ...config,
        headers: { ...config.headers, "Content-Type": "multipart/form-data" },
        onUploadProgress: trackUpload(
          (progress) =>
            updateEntry(entry.id, {
              ...progress,
              // The server still has to pass the file on to cloud storage
              status: progress.percent >= 100 ? "saving" : "uploading",
            }),
          entry.file.size,
        ),
      });
      updateEntry(entry.id, { status: "done" });
      return true;
    } catch (error) {
      console.error("Upload failed:", error);
      updateEntry(entry.id, {
        status: "failed",
        error: getErrorMessage(error),
      });
      return false;
    }
  };

  const upload = async (selected) => {
    setShowErrors(true);
    if (
      isSending.current ||
      !targetFolder ||
      selected.some((entry) => getNameError(entry.name))
    )
      return;

    isSending.current = true;
    setIsBusy(true);
    let uploaded = 0;
    for (const entry of selected) {
      if (await uploadEntry(entry)) uploaded += 1;
    }
    isSending.current = false;
    setIsBusy(false);

    if (!uploaded) return;
    onUploaded();
    const isAllDone = entries.every(
      (entry) => entry.status === "done" || selected.includes(entry),
    );
    if (uploaded === selected.length && isAllDone) {
      toastSuccess(
        uploaded === 1 ? "File uploaded" : `${uploaded} files uploaded`,
      );
      onClose();
    }
  };

  const countOf = (status) =>
    entries.filter((entry) => entry.status === status).length;
  const pending = entries.filter((entry) => entry.status === "ready");
  const doneCount = countOf("done");
  const failedCount = countOf("failed");

  return (
    <Modal
      title="Upload photos and videos"
      wide
      canClose={!isBusy}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={isBusy}
            onClick={onClose}
          >
            {doneCount ? "Close" : "Cancel"}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={isBusy || pending.length === 0}
            onClick={() => upload(pending)}
          >
            {isBusy ? (
              <LuLoaderCircle size={16} className="animate-spin" />
            ) : (
              <LuUpload size={16} />
            )}
            {isBusy
              ? `Uploading, ${doneCount} of ${entries.length} done`
              : pending.length > 1
                ? `Upload ${pending.length} files`
                : "Upload"}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        {folderName && (
          <p className="flex items-center gap-2.5 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2.5">
            <LuFolder size={18} className="shrink-0 text-blue-600" />
            <span className="min-w-0 [overflow-wrap:anywhere]">
              Upload to <strong className="text-gray-900">{folderName}</strong>
            </span>
          </p>
        )}
        {folders && (
          <label className="block">
            <span className="mb-1.5 block font-medium text-gray-700">
              Upload to {noun}
            </span>
            <select
              value={targetFolder}
              disabled={isBusy}
              aria-invalid={showErrors && !targetFolder}
              onChange={(event) => setTargetFolder(event.target.value)}
              className="form-input"
            >
              <option value="">Choose a {noun}</option>
              {folders.map((folder) => (
                <option key={folder.folder_id} value={folder.folder_id}>
                  {folder.folder_name}
                </option>
              ))}
            </select>
            {showErrors && !targetFolder && (
              <span role="alert" className="mt-1 block text-xs text-red-600">
                Choose the {noun} to upload to
              </span>
            )}
          </label>
        )}
        <div
          {...getRootProps()}
          className={`flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed px-4 text-center transition-colors duration-150 ${
            entries.length ? "py-4" : "py-9"
          } ${
            isBusy
              ? "cursor-not-allowed border-gray-200 opacity-50"
              : isDragActive
                ? "border-blue-500 bg-blue-50"
                : "border-gray-300 hover:border-blue-400 hover:bg-gray-50"
          }`}
        >
          <input {...getInputProps({ accept: "image/*,video/*" })} />
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-700">
            <LuUpload size={20} />
          </span>
          <p className="mt-2 text-sm text-gray-800">
            {isDragActive ? (
              <span className="font-semibold text-blue-700">Drop the files to add them</span>
            ) : (
              <>
                Drop {entries.length ? "more " : ""}photos and videos here or{" "}
                <span className="font-semibold text-blue-700">choose files</span>
              </>
            )}
          </p>
          <p className="mt-1 text-xs text-gray-600">
            Videos: MP4, M4V, WebM, MOV. Images: JPG, PNG, WebP, GIF. Up to {MAX_MB} MB
            per file.
          </p>
        </div>

        {rejected.length > 0 && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-red-700"
          >
            <LuCircleAlert size={16} className="mt-0.5 shrink-0" />
            <span className="min-w-0 break-words">
              Not added: {rejected.join(", ")}
            </span>
          </p>
        )}

        {!isBusy && failedCount > 0 && (
          <p role="alert" className="font-medium text-gray-900">
            {doneCount} uploaded, {failedCount} failed. Failed files can be tried again.
          </p>
        )}

        {entries.length > 0 && (
          <ul className="space-y-2">
            {entries.map((entry) => (
              <FileRow
                key={entry.id}
                entry={entry}
                isBusy={isBusy}
                onRename={(id, name) => updateEntry(id, { name })}
                onRemove={(id) =>
                  setEntries((current) =>
                    current.filter((item) => item.id !== id),
                  )
                }
                onRetry={() => upload([entry])}
              />
            ))}
          </ul>
        )}

        <label className="block">
          <span className="mb-1.5 block font-medium text-gray-700">
            Description{" "}
            <span className="font-normal text-gray-500">
              {entries.length > 1
                ? "(optional, used for every file)"
                : "(optional)"}
            </span>
          </span>
          <textarea
            rows={3}
            value={description}
            disabled={isBusy}
            aria-describedby="upload-description-help"
            placeholder="For example, folder attachment for a 10 mm bottom hem. Removes the pressing step before sewing."
            onChange={(event) => setDescription(event.target.value)}
            className="form-input resize-none"
          />
          <span
            id="upload-description-help"
            className="mt-1 block text-xs text-gray-600"
          >
            Say what it is, which operation or machine it is for, and what it
            improves. Other factories read this, and the search uses it.
          </span>
        </label>
      </div>
    </Modal>
  );
};

export default UploadDialog;
