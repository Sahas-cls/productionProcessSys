import { useCallback, useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import axios from "axios";
import {
  LuCircleAlert,
  LuCircleCheck,
  LuImage,
  LuLoaderCircle,
  LuRotateCw,
  LuUpload,
  LuVideo,
  LuX,
} from "react-icons/lu";
import Modal from "./ui/Modal";
import { authConfig } from "../data/folderKinds";
import {
  formatFileSize,
  formatTimeLeft,
  getErrorMessage,
} from "../utils/format";
import { toastSuccess } from "../utils/dialogs";

const VIDEO_TYPES = ["video/mp4", "video/webm", "video/ogg", "video/quicktime"];
const IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
];
const NAME_PATTERN = /^[a-zA-Z0-9\s\-_.]+$/;

const getNameError = (name) => {
  if (name.trim().length < 3) return "Use at least 3 characters";
  if (name.length > 100) return "Use 100 characters or fewer";
  if (!NAME_PATTERN.test(name)) {
    return "Use only letters, numbers, spaces and - _ .";
  }
  return "";
};

const isSupported = (file) =>
  [...VIDEO_TYPES, ...IMAGE_TYPES].includes(file.type);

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
  entries: files.filter(isSupported).map(createEntry),
  rejected: files.filter((file) => !isSupported(file)).map((file) => file.name),
});

const ProgressBar = ({ entry }) => {
  const isSaving = entry.status === "saving";
  return (
    <div className="mt-2">
      <div
        role="progressbar"
        aria-label={`Upload progress for ${entry.name}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={isSaving ? undefined : entry.percent}
        className="h-1.5 overflow-hidden rounded-full bg-gray-200"
      >
        <div
          className={`h-full rounded-full bg-blue-600 transition-[width] duration-200 ${
            isSaving ? "animate-pulse" : ""
          }`}
          style={{ width: `${isSaving ? 100 : entry.percent}%` }}
        />
      </div>
      <div className="mt-1 flex justify-between text-xs tabular-nums text-gray-500">
        <span>
          {isSaving
            ? "Processing: saving to cloud storage"
            : `Uploading ${entry.percent}%`}
        </span>
        {!isSaving && entry.timeLeft != null && (
          <span>{formatTimeLeft(entry.timeLeft)}</span>
        )}
      </div>
    </div>
  );
};

const FileRow = ({
  entry,
  isBusy,
  showErrors,
  onRename,
  onRemove,
  onRetry,
}) => {
  const Icon = entry.isVideo ? LuVideo : LuImage;
  const nameError = getNameError(entry.name);
  const isEditable = entry.status === "ready" || entry.status === "failed";
  const isActive = entry.status === "uploading" || entry.status === "saving";

  return (
    <li className="flex gap-3 rounded-lg border border-gray-200 p-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-600">
        <Icon size={18} />
      </span>
      <div className="min-w-0 flex-1">
        {isEditable ? (
          <input
            type="text"
            value={entry.name}
            aria-label={`Name for ${entry.file.name}`}
            aria-invalid={showErrors && Boolean(nameError)}
            disabled={isBusy}
            onChange={(event) => onRename(entry.id, event.target.value)}
            className="form-input form-input-sm"
          />
        ) : (
          <p className="truncate font-medium text-gray-900">{entry.name}</p>
        )}
        {showErrors && isEditable && nameError && (
          <p className="mt-1 text-xs text-red-600">{nameError}</p>
        )}
        <p className="mt-1 truncate text-xs text-gray-500">
          {entry.file.name} · {formatFileSize(entry.file.size)}
        </p>
        {isActive && <ProgressBar entry={entry} />}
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

  const updateEntry = (id, changes) =>
    setEntries((current) =>
      current.map((entry) =>
        entry.id === id ? { ...entry, ...changes } : entry,
      ),
    );

  const addFiles = useCallback((files) => {
    const next = splitFiles(files);
    setEntries((current) => [...current, ...next.entries]);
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
      percent: 0,
      timeLeft: null,
      error: "",
    });
    const formData = new FormData();
    formData.append("attachment", entry.file);
    formData.append("fileName", entry.name);
    formData.append("folderName", targetFolder);
    formData.append("description", description);
    formData.append("mediaType", entry.isVideo ? "video" : "image");

    const config = authConfig();
    try {
      await axios.post(kind.upload, formData, {
        ...config,
        headers: { ...config.headers, "Content-Type": "multipart/form-data" },
        onUploadProgress: ({ loaded, total, estimated }) => {
          // Round down so 100% only shows once everything has been sent
          const percent = Math.min(
            100,
            Math.floor((loaded * 100) / (total || entry.file.size)),
          );
          updateEntry(entry.id, {
            percent,
            timeLeft: estimated ?? null,
            // The server still has to pass the file on to cloud storage
            status: percent >= 100 ? "saving" : "uploading",
          });
        },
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
    if (!targetFolder || selected.some((entry) => getNameError(entry.name)))
      return;

    setIsBusy(true);
    let uploaded = 0;
    for (const entry of selected) {
      if (await uploadEntry(entry)) uploaded += 1;
    }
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

  const pending = entries.filter((entry) => entry.status === "ready");

  return (
    <Modal
      title="Upload photos and videos"
      description={folderName && `To ${folderName}`}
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
            {entries.some((entry) => entry.status === "done")
              ? "Close"
              : "Cancel"}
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
              ? "Uploading"
              : pending.length > 1
                ? `Upload ${pending.length} files`
                : "Upload"}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div
          {...getRootProps()}
          className={`flex cursor-pointer flex-col items-center rounded-xl border border-dashed px-4 text-center transition-colors duration-150 ${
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
          <LuUpload size={20} className="text-gray-500" />
          <p className="mt-2 text-gray-600">
            Drop files here or{" "}
            <span className="font-medium text-blue-600">choose files</span>
          </p>
          <p className="mt-0.5 text-xs text-gray-500">
            Videos: MP4, WebM, OGG, MOV. Images: JPG, PNG, WebP, GIF.
          </p>
        </div>

        {rejected.length > 0 && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-red-700"
          >
            <LuCircleAlert size={16} className="mt-0.5 shrink-0" />
            <span className="min-w-0 break-words">
              Not added, because the file type isn't supported:{" "}
              {rejected.join(", ")}
            </span>
          </p>
        )}

        {entries.length > 0 && (
          <ul className="space-y-2">
            {entries.map((entry) => (
              <FileRow
                key={entry.id}
                entry={entry}
                isBusy={isBusy}
                showErrors={showErrors}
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

        {folders && (
          <label className="block">
            <span className="mb-1.5 block font-medium text-gray-700">
              Folder
            </span>
            <select
              value={targetFolder}
              disabled={isBusy}
              onChange={(event) => setTargetFolder(event.target.value)}
              className="form-input"
            >
              <option value="">Choose a folder</option>
              {folders.map((folder) => (
                <option key={folder.folder_id} value={folder.folder_id}>
                  {folder.folder_name}
                </option>
              ))}
            </select>
            {showErrors && !targetFolder && (
              <span className="mt-1 block text-xs text-red-600">
                Choose the folder to upload to
              </span>
            )}
          </label>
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
            rows={2}
            value={description}
            disabled={isBusy}
            onChange={(event) => setDescription(event.target.value)}
            className="form-input resize-none"
          />
        </label>
      </div>
    </Modal>
  );
};

export default UploadDialog;
