// onUploadProgress of an axios request. Gives onProgress({ percent, timeLeft })
export const trackUpload =
  (onProgress, size) =>
  ({ loaded, total, estimated }) =>
    onProgress({
      // Rounded down, so 100% only shows once everything has been sent
      percent: Math.min(100, Math.floor((loaded * 100) / (total || size || loaded || 1))),
      timeLeft: estimated ?? null,
    });

export const UPLOAD_START = { percent: 0, timeLeft: null };
