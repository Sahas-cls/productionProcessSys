import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { LuCamera, LuLoaderCircle, LuUpload } from "react-icons/lu";
import VideoCamera from "../components/media/VideoCamera";
import PageHeader from "../components/PageHeader";
import BackLink from "../components/ui/BackLink";
import ErrorNote from "../components/ui/ErrorNote";
import FormField from "../components/ui/FormField";
import UploadProgress from "../components/ui/UploadProgress";
import { useLeaveWarning } from "../hooks/useLeaveWarning";
import { useSingleSave } from "../hooks/useSingleSave";
import { describeError } from "../utils/apiError";
import { confirmDiscard, toastSuccess } from "../utils/dialogs";
import { formatFileSize, formatLength } from "../utils/format";
import { trackUpload, UPLOAD_START } from "../utils/uploadProgress";

const uploadUrl = `${import.meta.env.VITE_API_URL}/api/specialOp/upload-special-video`;

const schema = Yup.object({
  videoName: Yup.string()
    .trim()
    .required("Enter a title")
    .max(100, "Use 100 characters or fewer"),
  videoDescription: Yup.string().max(500, "Use 500 characters or fewer"),
});

const toFormData = (video, { videoName, videoDescription }, quality) => {
  const { file, duration } = video;
  const extension = file.type.includes("webm") ? "webm" : "mp4";
  const safeName = videoName
    .trim()
    .replace(/[^a-z0-9]/gi, "_")
    .toLowerCase();
  const formData = new FormData();
  formData.append("videoName", videoName.trim());
  formData.append("videoDescription", videoDescription.trim());
  formData.append("recordingDuration", Math.floor(duration || 0));
  formData.append("videoQuality", quality);
  formData.append("originalSize", file.size);
  formData.append("compressedSize", file.size);
  formData.append(
    "video",
    new File([file], `${safeName}_${Date.now()}.${extension}`, {
      type: `video/${extension}`,
    }),
  );
  return formData;
};

const VideoPicker = ({ onFile, onCamera, onProblem }) => {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple: false,
    onDrop: (accepted, refused) => {
      const file = accepted[0] ?? refused[0]?.file;
      if (!file) return;
      if (refused.length > 1) onProblem("Choose one video at a time.");
      else if (!file.type.includes("video")) onProblem("Choose a video file.");
      else onFile(file);
    },
  });
  return (
    <div className="space-y-3">
      <div
        {...getRootProps()}
        className={`flex cursor-pointer flex-col items-center rounded-xl border border-dashed px-4 py-14 text-center transition-colors duration-150 ${
          isDragActive
            ? "border-blue-600 bg-blue-50"
            : "border-control hover:border-blue-600 hover:bg-gray-50"
        }`}
      >
        <input
          {...getInputProps({
            accept: "video/*",
            "aria-label": "Choose a video file",
          })}
        />
        <LuUpload size={22} className="text-gray-600" />
        <p className="mt-2 text-gray-700">
          Drop a video here or{" "}
          <span className="font-semibold text-blue-600">choose a file</span>
        </p>
        <p className="mt-0.5 text-gray-600">Up to 500 MB</p>
      </div>
      <button
        type="button"
        className="btn btn-secondary w-full"
        onClick={onCamera}
      >
        <LuCamera size={16} />
        Record a video
      </button>
    </div>
  );
};

const SpecialVideoUpload = () => {
  // { file, url, duration, isCaptured }
  const [video, setVideo] = useState(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [quality, setQuality] = useState("medium");
  const [hasNoPreview, setHasNoPreview] = useState(false);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState(null);
  const isBusy = progress !== null;
  useLeaveWarning(Boolean(video) || isRecording);

  const url = video?.url;
  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);

  const setFile = (file, isCaptured = false) => {
    setError(null);
    setHasNoPreview(false);
    setIsCameraOpen(false);
    setVideo({ file, isCaptured, url: URL.createObjectURL(file) });
  };

  const handleSubmit = useSingleSave(async (values) => {
    setError(null);
    setProgress(UPLOAD_START);
    try {
      await axios.post(uploadUrl, toFormData(video, values, quality), {
        withCredentials: true,
        timeout: 600000,
        onUploadProgress: trackUpload(setProgress, video.file.size),
      });
      toastSuccess("Video uploaded", values.videoName.trim());
      setVideo(null);
      formik.resetForm();
    } catch (reason) {
      console.error("Upload failed:", reason);
      setError(
        reason.code === "ECONNABORTED"
          ? "The upload took too long. Please try again."
          : describeError(reason, "The video was not uploaded. Please try again."),
      );
    } finally {
      setProgress(null);
    }
  });

  const formik = useFormik({
    initialValues: { videoName: "", videoDescription: "" },
    validationSchema: schema,
    onSubmit: handleSubmit,
  });

  return (
    <div className="px-4 py-6 md:px-8">
      <BackLink to="/special/uploaded-videos" />
      <PageHeader
        title="Upload Special Video"
        intro="Record a video or choose one from this device"
      >
        <Link to="/special/uploaded-videos" className="btn btn-secondary">
          My videos
        </Link>
      </PageHeader>

      <div className="card mt-6 max-w-3xl p-5 md:p-6">
        {!video && isCameraOpen && (
          <VideoCamera
            quality={quality}
            onQuality={setQuality}
            onRecording={setIsRecording}
            onCapture={(recording) => setFile(recording, true)}
            onCancel={() => setIsCameraOpen(false)}
          />
        )}
        {!video && !isCameraOpen && (
          <VideoPicker
            onFile={setFile}
            onProblem={setError}
            onCamera={() => {
              setError(null);
              setIsCameraOpen(true);
            }}
          />
        )}
        {video && (
          <form noValidate className="space-y-4" onSubmit={formik.handleSubmit}>
            <div>
              <video
                src={video.url}
                controls
                playsInline
                preload="metadata"
                aria-label="Preview of the video"
                className="max-h-[52vh] w-full rounded-xl bg-gray-950 object-contain"
                onLoadedMetadata={({ currentTarget: { duration } }) =>
                  Number.isFinite(duration) &&
                  setVideo((current) => current && { ...current, duration })
                }
                onError={() => setHasNoPreview(true)}
              />
              <p className="mt-2 text-gray-600 [overflow-wrap:anywhere]">
                {[
                  video.file.name,
                  formatFileSize(video.file.size),
                  video.duration && formatLength(video.duration),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {hasNoPreview && (
                <p className="mt-1 text-gray-600">
                  This browser can't show a preview of the file. You can still
                  upload it.
                </p>
              )}
            </div>
            <FormField
              formik={formik}
              name="videoName"
              label="Title"
              hint="Up to 100 characters. Every video needs its own title"
              disabled={isBusy}
            />
            <FormField
              as="textarea"
              formik={formik}
              name="videoDescription"
              label="Description (optional)"
              rows={3}
              aria-required={false}
              disabled={isBusy}
            />
            {progress && <UploadProgress name="video" {...progress} />}
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={isBusy}
                onClick={async () => {
                  if (video.isCaptured && !(await confirmDiscard())) return;
                  setIsCameraOpen(video.isCaptured);
                  setVideo(null);
                  setError(null);
                }}
              >
                {video.isCaptured ? "Record again" : "Choose another file"}
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isBusy}
              >
                {isBusy ? (
                  <LuLoaderCircle size={16} className="animate-spin" />
                ) : (
                  <LuUpload size={16} />
                )}
                {isBusy ? "Uploading" : "Upload"}
              </button>
            </div>
          </form>
        )}
        {error && (
          <div className="mt-4">
            <ErrorNote>{error}</ErrorNote>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpecialVideoUpload;
