import { useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import {
  LuCamera,
  LuFileSpreadsheet,
  LuLoaderCircle,
  LuUpload,
} from "react-icons/lu";
import { useSingleSave } from "../../hooks/useSingleSave";
import { describeError } from "../../utils/apiError";
import { confirmDiscard, toastSuccess } from "../../utils/dialogs";
import { formatFileSize, formatLength } from "../../utils/format";
import { UPLOAD_TYPES, uploadMedia } from "../../utils/operationMedia";
import { UPLOAD_START } from "../../utils/uploadProgress";
import ErrorNote from "../ui/ErrorNote";
import Modal from "../ui/Modal";
import UploadProgress from "../ui/UploadProgress";
import PhotoCamera from "./PhotoCamera";
import VideoCamera from "./VideoCamera";

const Preview = ({ type, media, onDuration, onError }) => {
  if (type === "techpack") {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-gray-200 p-4">
        <LuFileSpreadsheet size={24} className="shrink-0 text-green-600" />
        <div className="min-w-0">
          <p className="font-medium text-gray-900 [overflow-wrap:anywhere]">
            {media.file.name}
          </p>
          <p className="text-gray-600">{formatFileSize(media.file.size)}</p>
        </div>
      </div>
    );
  }
  const className =
    "max-h-[52vh] w-full rounded-xl bg-gray-950 object-contain";
  return (
    <>
      {type === "video" ? (
        <video
          src={media.url}
          controls
          playsInline
          preload="metadata"
          aria-label="Preview of the video"
          className={className}
          onLoadedMetadata={({ currentTarget: { duration } }) =>
            Number.isFinite(duration) && onDuration(duration)
          }
          onError={onError}
        />
      ) : (
        <img
          src={media.url}
          alt="Preview"
          className={className}
          onError={onError}
        />
      )}
      <p className="mt-2 text-gray-600 [overflow-wrap:anywhere]">
        {[
          media.file.name,
          formatFileSize(media.file.size),
          media.duration && formatLength(media.duration),
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>
    </>
  );
};

// Uploads one file for an operation, from the device or its camera.
// target: see utils/operationMedia. types: what can be chosen.
// onUploaded(type) is called when a file is saved.
const MediaUploadDialog = ({ title, target, types, onUploaded, onClose }) => {
  const [type, setType] = useState(types[0]);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [quality, setQuality] = useState("medium");
  // { file, url, duration, isCaptured }
  const [media, setMedia] = useState(null);
  const [hasNoPreview, setHasNoPreview] = useState(false);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");
  const config = UPLOAD_TYPES[type];
  const isBusy = progress !== null;

  const url = media?.url;
  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);

  // Warn before the tab is closed in the middle of an upload
  useEffect(() => {
    if (!isBusy) return;
    const warn = (event) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isBusy]);

  const setFile = (file, isCaptured = false) => {
    setHasNoPreview(false);
    setError("");
    setIsCameraOpen(false);
    setMedia({ file, isCaptured, url: URL.createObjectURL(file) });
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple: false,
    onDrop: (accepted, refused) => {
      const file = accepted[0] ?? refused[0]?.file;
      if (!file) return;
      const problem =
        refused.length > 1 ? "Choose one file at a time." : config.check(file);
      if (problem) setError(problem);
      else setFile(file);
    },
  });

  // A recording exists nowhere else yet
  const canLeave = async () =>
    !(media?.isCaptured || isRecording) || confirmDiscard();

  const changeType = async (next) => {
    if (next === type || !(await canLeave())) return;
    setType(next);
    setMedia(null);
    setError("");
    setIsCameraOpen(false);
    setIsRecording(false);
  };

  const upload = useSingleSave(async () => {
    setError("");
    setProgress(UPLOAD_START);
    try {
      await uploadMedia({
        type,
        target,
        file: media.file,
        details: { duration: media.duration, quality },
        onProgress: setProgress,
      });
      toastSuccess(config.success, target.name ?? `Style ${target.styleNo}`);
      onUploaded(type);
      onClose();
    } catch (reason) {
      console.error("Upload failed:", reason);
      setProgress(null);
      setError(
        reason.code === "ECONNABORTED"
          ? "The upload took too long. Please try again."
          : describeError(reason, "The file was not uploaded. Please try again."),
      );
    }
  });

  return (
    <Modal
      wide
      title={title}
      description={[
        target.name,
        target.styleNo && `Style ${target.styleNo}`,
      ]
        .filter(Boolean)
        .join(" · ")}
      canClose={!isBusy}
      onClose={async () => {
        if (await canLeave()) onClose();
      }}
      footer={
        media && (
          <>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={isBusy}
              onClick={async () => {
                if (!(await canLeave())) return;
                setIsCameraOpen(media.isCaptured);
                setMedia(null);
                setError("");
              }}
            >
              {media.isCaptured
                ? type === "video"
                  ? "Record again"
                  : "Take again"
                : "Choose another file"}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={isBusy}
              onClick={upload}
            >
              {isBusy ? (
                <LuLoaderCircle size={16} className="animate-spin" />
              ) : (
                <LuUpload size={16} />
              )}
              {isBusy ? "Uploading" : "Upload"}
            </button>
          </>
        )
      }
    >
      <div className="space-y-4">
        {types.length > 1 && (
          <div role="group" aria-label="What to upload" className="tabs">
            {types.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === type}
                disabled={isBusy || isRecording}
                className={`tab ${id === type ? "tab-active bg-white shadow-sm" : ""}`}
                onClick={() => changeType(id)}
              >
                {UPLOAD_TYPES[id].label}
              </button>
            ))}
          </div>
        )}

        {type === "techpack" && (
          <p className="text-gray-600">
            A tech pack belongs to the whole style, not to one operation.
          </p>
        )}

        {media ? (
          <div>
            <Preview
              type={type}
              media={media}
              onDuration={(duration) =>
                setMedia((current) => current && { ...current, duration })
              }
              onError={() => setHasNoPreview(true)}
            />
            {hasNoPreview && (
              <p className="mt-2 text-gray-600">
                This browser can't show a preview of the file. You can still
                upload it.
              </p>
            )}
            {progress && (
              <UploadProgress name={config.label.toLowerCase()} {...progress} />
            )}
          </div>
        ) : isCameraOpen ? (
          type === "video" ? (
            <VideoCamera
              quality={quality}
              onQuality={setQuality}
              onRecording={setIsRecording}
              onCapture={(video) => setFile(video, true)}
              onCancel={() => setIsCameraOpen(false)}
            />
          ) : (
            <PhotoCamera
              onCapture={(photo) => setFile(photo, true)}
              onCancel={() => setIsCameraOpen(false)}
            />
          )
        ) : (
          <div className="space-y-3">
            <div
              {...getRootProps()}
              className={`flex cursor-pointer flex-col items-center rounded-xl border border-dashed px-4 py-10 text-center transition-colors duration-150 ${
                isDragActive
                  ? "border-blue-600 bg-blue-50"
                  : "border-control hover:border-blue-600 hover:bg-gray-50"
              }`}
            >
              <input
                {...getInputProps({
                  accept: config.accept,
                  "aria-label": `Choose a ${config.label.toLowerCase()} file`,
                })}
              />
              <LuUpload size={22} className="text-gray-600" />
              <p className="mt-2 text-gray-700">
                Drop a file here or{" "}
                <span className="font-semibold text-blue-600">choose a file</span>
              </p>
              <p className="mt-0.5 text-gray-600">{config.hint}</p>
            </div>
            {config.canCapture && (
              <button
                type="button"
                className="btn btn-secondary w-full"
                onClick={() => {
                  setError("");
                  setIsCameraOpen(true);
                }}
              >
                <LuCamera size={16} />
                {type === "video" ? "Record a video" : "Take a photo"}
              </button>
            )}
          </div>
        )}

        {error && <ErrorNote>{error}</ErrorNote>}
      </div>
    </Modal>
  );
};

export default MediaUploadDialog;
