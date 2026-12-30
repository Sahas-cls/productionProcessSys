// Makes a small preview image from the start of a video.
//
// The media proxy keeps its storage connection open when a browser abandons an
// open-ended request, so this asks for bounded pieces, one video at a time,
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

const readPart = async (url, first, last) => {
  const response = await fetch(url, {
    headers: { Range: `bytes=${first}-${last}` },
  });
  if (response.status === 206) return response.arrayBuffer();
  // Anything but a partial reply would mean downloading the whole video
  await response.body?.cancel();
  return null;
};

// An mp4 or mov is a row of boxes: 4 bytes length, 4 bytes name, content. Many
// phones store "moov", the index without which nothing can be shown, after
// "mdat", the pictures. Then this gets the index as well, and shortens the box
// with the pictures to the part that was read.
const addIndex = async (start, url, size) => {
  const view = new DataView(start);
  let at = 0;
  while (at + 16 <= start.byteLength) {
    const name = String.fromCharCode(...new Uint8Array(start, at + 4, 4));
    // 1 means that the length follows the name, in 8 bytes
    const isLong = view.getUint32(at) === 1;
    const length = isLong ? Number(view.getBigUint64(at + 8)) : view.getUint32(at);
    const next = at + length;
    if (name === "mdat") {
      const isIndexAfter =
        next > start.byteLength && next < size && size - next <= CHUNK_BYTES * 2;
      const index = isIndexAfter && (await readPart(url, next, size - 1));
      if (!index) return [start];
      const kept = start.byteLength - at;
      if (isLong) view.setBigUint64(at + 8, BigInt(kept));
      else view.setUint32(at, kept);
      return [start, index];
    }
    if (name === "moov" || length < 8) return [start];
    at = next;
  }
  return [start];
};

const createThumbnail = async ({ url, size, type }) => {
  const key = url.split("?")[0];
  const cache = window.caches ? await caches.open(CACHE_NAME) : null;
  const saved = await cache?.match(key);
  if (saved) return URL.createObjectURL(await saved.blob());

  const start = await readPart(key, 0, Math.min(CHUNK_BYTES, size) - 1);
  if (!start) return null;
  const parts = await addIndex(start, key, Number(size));
  const frame = await drawFrame(new Blob(parts, { type: type || "video/mp4" }));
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
