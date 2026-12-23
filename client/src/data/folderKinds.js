const API = import.meta.env.VITE_API_URL;

// Attachments and jig operations work the same way through different endpoints
export const FOLDER_KINDS = {
  attachment: {
    title: "Attachments",
    intro: "Photos and videos of attachments, organised in folders",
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
    intro: "Photos and videos of jigs, organised in folders",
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

export const getMediaUrl = (mediaUrl, version) =>
  mediaUrl
    ? `${API}/api/b2-files/${mediaUrl.replace(/^\//, "")}?t=${version}`
    : null;
