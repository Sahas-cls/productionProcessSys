// Text for a failed request. fallback: what did not happen, as a sentence
export const describeError = (error, fallback) => {
  const { status, data } = error.response ?? {};
  if (!error.response) {
    return "The server could not be reached. Check your connection and try again.";
  }
  if (/token/i.test(data?.message ?? "") && status === 401) {
    return "Your session has ended. Please log in again.";
  }
  const message = data?.message || data?.error;
  return status < 500 && typeof message === "string" ? message : fallback;
};
