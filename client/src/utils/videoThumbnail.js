// Makes a small preview image from the start of a video.
//
// The media proxy keeps its storage connection open when a browser abandons an
// open-ended request, so this asks for one bounded piece, one video at a time,
// and keeps the result on the device.
const CACHE_NAME = "video-thumbnails-v1";
const CHUNK_BYTES = 1.5 * 1024 * 1024;
const TIMEOUT_MS = 6000;

let queue = Promise.resolve();
const memory = new Map();

const drawFrame = (blob) =>
  new Promise((resolve) => {
    const video = document.createElement("video");
    const source = URL.createObjectURL(blob);
    const finish = (result) => {
      clearTimeout(timer);
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(source);
      resolve(result);
    };
    const timer = setTimeout(() => finish(null), TIMEOUT_MS);

    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.onerror = () => finish(null);
    video.onloadeddata = () => {
      if (!video.videoWidth) return finish(null);
      const canvas = document.createElement("canvas");
      canvas.width = 480;
      canvas.height = Math.round((480 * video.videoHeight) / video.videoWidth);
      canvas
        .getContext("2d")
        .drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(finish, "image/jpeg", 0.75);
    };
    video.src = source;
  });

const createThumbnail = async ({ url, size, type }) => {
  const key = url.split("?")[0];
  const cache = window.caches ? await caches.open(CACHE_NAME) : null;
  const saved = await cache?.match(key);
  if (saved) return URL.createObjectURL(await saved.blob());

  const end = Math.min(CHUNK_BYTES, size) - 1;
  const response = await fetch(key, { headers: { Range: `bytes=0-${end}` } });
  // Anything but a partial reply would mean downloading the whole video
  if (response.status !== 206) {
    await response.body?.cancel();
    return null;
  }
  const frame = await drawFrame(
    new Blob([await response.arrayBuffer()], { type: type || "video/mp4" }),
  );
  if (!frame) return null;
  await cache?.put(key, new Response(frame));
  return URL.createObjectURL(frame);
};

// Resolves to an image URL, or null when no preview can be made
export const getVideoThumbnail = (media, isStillWanted) => {
  const key = media.url.split("?")[0];
  if (memory.has(key)) return Promise.resolve(memory.get(key));

  const task = queue.then(async () => {
    if (memory.has(key)) return memory.get(key);
    if (!isStillWanted() || !Number(media.size)) return null;
    const result = await createThumbnail(media).catch(() => null);
    memory.set(key, result);
    return result;
  });
  queue = task;
  return task;
};
