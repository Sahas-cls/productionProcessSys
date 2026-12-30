export const MISSING = {
  title: "File not found",
  text: "The record exists, but its file is no longer in storage. An administrator can delete the record or upload the file again.",
};

// Why a video or image did not open. A browser only says that it failed, so
// this asks the server for the first two bytes of the file.
// code: MediaError code of the video
export const describeMediaFailure = async (url, code) => {
  if (!url) return MISSING;
  try {
    const response = await fetch(url, {
      headers: { Range: "bytes=0-1" },
      cache: "no-store",
    });
    await response.body?.cancel();
    if (response.status === 404) return MISSING;
    if (!response.ok) {
      return {
        title: "The file storage did not answer",
        text: "The file could not be read right now. Please try again in a moment.",
      };
    }
  } catch {
    return {
      title: "No connection",
      text: "Check your connection and try again.",
    };
  }
  if (code === 3 || code === 4) {
    return {
      title: "This video can't be played here",
      text: "The browser does not support its format. Download the file to watch it in another app.",
      canDownload: true,
    };
  }
  return {
    title: "Loading was interrupted",
    text: "The connection was lost while the file was loading. Please try again.",
  };
};
