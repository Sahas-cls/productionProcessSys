export const formatFileSize = (bytes) => {
  const size = Number(bytes);
  if (!size) return "Unknown size";
  const units = ["B", "KB", "MB", "GB"];
  const step = Math.min(3, Math.floor(Math.log(size) / Math.log(1024)));
  return `${(size / 1024 ** step).toFixed(step === 0 ? 0 : 1)} ${units[step]}`;
};

export const formatDate = (value) => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

// "MP4" for "clip.mp4", or nothing
export const getExtension = (name) => name.match(/\.(\w{2,4})$/)?.[1].toUpperCase();

// Length of a video, for example 1:05
export const formatLength = (seconds) => {
  const total = Math.round(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

export const formatTimeLeft = (seconds) => {
  const total = Math.ceil(seconds);
  if (total < 60) return `${total}s left`;
  return `${Math.floor(total / 60)}m ${total % 60}s left`;
};

export const getErrorMessage = (error, fallback = "Please try again.") =>
  error?.response?.data?.message ||
  error?.response?.data?.msg ||
  (error?.request && !error?.response
    ? "No response from the server. Check your connection and try again."
    : fallback);

// Many operations hold "-" where nothing was entered
export const isBlank = (value) => /^[\s\-–—]*$/.test(value ?? "");

// SMV with at least three decimals, so the values line up. Never rounds.
// Helper operations store text, which is shown as it is when it isn't a number
export const formatSmv = (value) => {
  const text = String(value ?? "").trim();
  if (!text) return "N/A";
  if (!/^\d+(\.\d+)?$/.test(text)) return text;
  const [whole, decimals = ""] = text.split(".");
  return `${whole}.${decimals.padEnd(3, "0")}`;
};

export const formatSmvUnit = (value) => {
  const text = formatSmv(value);
  return /^\d/.test(text) ? `${text} min` : text;
};
