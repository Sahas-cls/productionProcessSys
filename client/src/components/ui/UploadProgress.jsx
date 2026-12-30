import { formatTimeLeft } from "../../utils/format";

// Sending takes a while, and after that the server still has work to do.
// savingText: what that work is
const UploadProgress = ({
  name,
  percent,
  timeLeft,
  isSaving = percent >= 100,
  savingText = "Processing: saving to cloud storage",
}) => (
  <div className="mt-2 scroll-mb-5">
    <div className="mb-1 flex items-baseline justify-between gap-3 text-xs tabular-nums text-gray-600">
      <span>
        {isSaving ? savingText : "Uploading"}
        {!isSaving && timeLeft != null && ` · ${formatTimeLeft(timeLeft)}`}
      </span>
      <span className="text-sm font-semibold text-blue-700">
        {isSaving ? 100 : percent}%
      </span>
    </div>
    <div
      role="progressbar"
      aria-label={`Upload progress for ${name}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={isSaving ? undefined : percent}
      aria-valuetext={isSaving ? savingText : undefined}
      className="h-2 overflow-hidden rounded-full bg-gray-200"
    >
      <div
        className={`h-full rounded-full bg-blue-600 transition-[width] duration-200 ${
          isSaving ? "animate-pulse" : ""
        }`}
        style={{ width: `${isSaving ? 100 : percent}%` }}
      />
    </div>
  </div>
);

export default UploadProgress;
