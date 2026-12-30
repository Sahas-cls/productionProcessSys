const byDate = (a, b) => new Date(b.date) - new Date(a.date);
const byName = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true });

export const plural = (count, noun) => `${count} ${noun}${count === 1 ? "" : "s"}`;

// Text typed by the user, found in a name or a description
export const isMatch = ({ name, description }, keyword) =>
  [name, description].some((text) => text?.toLowerCase().includes(keyword));

// The server only lets people delete what they uploaded themselves
export const isOwnFile = ({ uploadedBy }, user) =>
  Boolean(user) && uploadedBy === user.userId;

export const FILE_SORTS = {
  newest: { label: "Newest first", compare: byDate },
  oldest: { label: "Oldest first", compare: (a, b) => byDate(b, a) },
  name: { label: "Name A to Z", compare: byName },
  largest: { label: "Largest first", compare: (a, b) => b.size - a.size },
};

// updated is missing until the files are known
const getTime = ({ updated, created }) => new Date(updated ?? created).getTime() || 0;

export const COLLECTION_SORTS = {
  updated: { label: "Recently updated", compare: (a, b) => getTime(b) - getTime(a) },
  newest: {
    label: "Newest collection",
    compare: (a, b) => new Date(b.created) - new Date(a.created),
  },
  oldest: {
    label: "Oldest collection",
    compare: (a, b) => new Date(a.created) - new Date(b.created),
  },
  name: { label: "Name A to Z", compare: byName },
  files: {
    label: "Most files",
    compare: (a, b) => (b.items?.length ?? 0) - (a.items?.length ?? 0) || byName(a, b),
  },
};

// items: undefined while they are read, null when that failed
export const getCollection = (folder, items) => {
  const files = items && [...items].sort(byDate);
  const videos = files?.filter(({ isVideo }) => isVideo);
  const dates = [folder.updatedAt, folder.createdAt, files?.[0]?.date].filter(Boolean);
  return {
    folder,
    id: folder.folder_id,
    name: folder.folder_name || "No name",
    created: folder.createdAt,
    updated: files
      ? new Date(Math.max(...dates.map((date) => new Date(date)))).toISOString()
      : undefined,
    items: files,
    videoCount: videos?.length,
    imageCount: files && files.length - videos.length,
  };
};
