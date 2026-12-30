import axios from "axios";

const API = import.meta.env.VITE_API_URL;

// Attachments and jig operations work the same way through different endpoints
export const FOLDER_KINDS = {
  attachment: {
    title: "Attachments",
    intro:
      "Machine attachments and work aids shared by the factories, as photos and demonstration videos",
    noun: "collection",
    collectionsTitle: "Innovation collections",
    path: "/innovations/attachments",
    listFolders: `${API}/api/attachment-folder/get-folders`,
    getFolder: (id) => `${API}/api/attachment-folder/get-folder/${id}`,
    createFolder: `${API}/api/attachment-folder/create-att-folder`,
    renameFolder: (id) => `${API}/api/attachment-folder/rename-att-folder/${id}`,
    deleteFolder: (id) => `${API}/api/attachment-folder/delete-att-folder/${id}`,
    listMedia: (id) => `${API}/api/attachment/attachment-media/${id}`,
    deleteMedia: (id) => `${API}/api/attachment/attachment-media/${id}`,
    upload: `${API}/api/attachment/attachment-media/upload`,
    mediaKey: "attachment_media_id",
  },
  jig: {
    title: "Jig Operations",
    intro: "Jigs and work aids shared by the factories, as photos and demonstration videos",
    noun: "collection",
    collectionsTitle: "Jig collections",
    path: "/innovations/jig-operations",
    listFolders: `${API}/api/jig-folders/get-folders`,
    getFolder: (id) => `${API}/api/jig-folders/get-folder/${id}`,
    createFolder: `${API}/api/jig-folders/create-jig-folder`,
    renameFolder: (id) => `${API}/api/jig-folders/rename-jig-folder/${id}`,
    deleteFolder: (id) => `${API}/api/jig-folders/delete-jig-folder/${id}`,
    listMedia: (id) =>
      `${API}/api/jig-operations/jig-operation-media/folder/${id}`,
    deleteMedia: (id) => `${API}/api/jig-operations/jig-operation-media/${id}`,
    upload: `${API}/api/jig-operations/upload-jig-operation-media`,
    mediaKey: "jig_media_id",
  },
};

export const authConfig = () => ({
  withCredentials: true,
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

const getMediaUrl = (mediaUrl) =>
  mediaUrl
    ? `${API}/api/b2-files/${mediaUrl.replace(/^\//, "")}`
    : null;

const toItem = (media, isVideo, kind) => ({
  id: media[kind.mediaKey],
  folderId: media.folder_id,
  isVideo,
  name: media.file_name ?? "Untitled",
  description: media.description?.trim(),
  size: Number(media.file_size) || 0,
  type: media.mime_type,
  date: media.created_at ?? media.createdAt,
  uploadedBy: media.uploaded_by,
  url: getMediaUrl(media.media_url),
});

// The server gives no answer at all when reading a list fails
const LIST_TIMEOUT = 30000;

// All photos and videos of a folder
export const loadFolderMedia = async (kind, folderId, { signal } = {}) => {
  const { data } = await axios.get(kind.listMedia(folderId), {
    ...authConfig(),
    signal,
    timeout: LIST_TIMEOUT,
  });
  if (data.status !== "Ok") throw new Error(data.message);
  return [
    ...(data.images ?? []).map((media) => toItem(media, false, kind)),
    ...(data.videos ?? []).map((media) => toItem(media, true, kind)),
  ];
};
