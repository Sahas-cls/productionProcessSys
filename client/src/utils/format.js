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
