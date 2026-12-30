import axios from "axios";
import { getFileUrl } from "./styles";
import { trackUpload } from "./uploadProgress";

const apiUrl = import.meta.env.VITE_API_URL;
const MB = 1024 * 1024;

const getExtension = (name) => name.split(".").pop().toLowerCase();

const checkVideo = (file) => {
  if (!file.type.startsWith("video/")) return "Choose a video file.";
  if (["video/x-msvideo", "video/quicktime"].includes(file.type)) {
    return "AVI and MOV videos can't be used. Choose an MP4 or WebM video.";
  }
};

const checkImage = (file) => {
  if (!file.type.startsWith("image/")) return "Choose an image file.";
  if (file.size > 5 * MB) return "The image is larger than 5 MB.";
};

const checkTechPack = (file) => {
  if (!["xls", "xlsx", "csv", "ods"].includes(getExtension(file.name))) {
    return "Choose an Excel file: XLS, XLSX, CSV or ODS.";
  }
  if (file.size > 10 * MB) return "The file is larger than 10 MB.";
  if (!file.size) return "The file is empty.";
};

// What can be uploaded for an operation
export const UPLOAD_TYPES = {
  video: {
    label: "Video",
    accept: "video/*",
    hint: "MP4 or WebM, up to 500 MB",
    check: checkVideo,
    canCapture: true,
    timeout: 600000,
    success: "Video uploaded",
  },
  image: {
    label: "Image",
    accept: "image/*",
    hint: "JPG, PNG, WebP or GIF, up to 5 MB",
    check: checkImage,
    canCapture: true,
    timeout: 60000,
    success: "Image uploaded",
  },
  techpack: {
    label: "Tech pack",
    accept: ".xls,.xlsx,.csv,.ods",
    hint: "XLS, XLSX, CSV or ODS, up to 10 MB",
    check: checkTechPack,
    timeout: 120000,
    success: "Tech pack uploaded",
  },
};

const toFormData = (fields) => {
  const formData = new FormData();
  Object.entries(fields).forEach(([name, value]) => formData.append(name, value));
  return formData;
};

// target: { isHelper, id, name, mainOperationId, styleId, styleNo }
const getTargetFields = (target) =>
  target.isHelper
    ? {
        hoId: target.id,
        hOpName: target.name,
        styleNo: target.styleNo,
        styleId: target.styleId,
      }
    : {
        styleId: target.styleId,
        styleNo: target.styleNo,
        moId: target.mainOperationId,
        sopId: target.id,
        subOpId: target.id,
        sopName: target.name,
      };

const getRequest = (type, target, file, { duration, quality }) => {
  const base = target.isHelper ? "helperOpMedia" : "subOperationMedia";
  if (type === "video") {
    const extension = file.type.includes("webm") ? "webm" : "mp4";
    return [
      `${base}/uploadVideos`,
      {
        ...getTargetFields(target),
        recordingDuration: Math.floor(duration || 0),
        videoQuality: quality,
        originalSize: file.size,
        compressedSize: file.size,
        video: new File([file], `operation-recording-${Date.now()}.${extension}`, {
          type: `video/${extension}`,
        }),
      },
    ];
  }
  if (type === "image") {
    return [
      `${base}/uploadImages`,
      {
        ...getTargetFields(target),
        originalSize: file.size,
        imageQuality: "high",
        uploadType: "image",
        image:
          file instanceof File
            ? file
            : new File([file], `operation-image-${Date.now()}.jpg`, {
                type: "image/jpeg",
              }),
      },
    ];
  }
  return [
    "subOperationMedia/uploadTechPack",
    {
      styleId: target.styleId,
      styleNo: target.styleNo,
      originalFileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      techPack: file,
    },
  ];
};

export const uploadMedia = async ({ type, target, file, details, onProgress }) => {
  const [path, fields] = getRequest(type, target, file, details);
  const { data } = await axios.post(`${apiUrl}/api/${path}`, toFormData(fields), {
    withCredentials: true,
    timeout: UPLOAD_TYPES[type].timeout,
    onUploadProgress: trackUpload(onProgress, file.size),
  });
  if (data?.success === false) throw new Error(data.message);
};

const getName = (path, fallback) => path?.split("/").pop() || fallback;

// Lists of stored files: where they come from, how one file looks, and how it
// is deleted. Used by the gallery pages.
export const MEDIA_LISTS = {
  subVideos: {
    list: (id) => `${apiUrl}/api/subOperationMedia/getVideos/${id}`,
    remove: ({ recordId }) =>
      `${apiUrl}/api/subOperationMedia/deleteVideo/${recordId}`,
    toItem: (record) => ({
      recordId: record.so_media_id,
      isVideo: true,
      path: record.media_url,
      name: record.original_filename || getName(record.media_url, "Video"),
      operation: record.sub_operation_name,
      styleId: record.style_id,
      type: record.file_type,
    }),
  },
  subImages: {
    list: (id) => `${apiUrl}/api/subOperationMedia/getImages/${id}`,
    remove: ({ recordId }) =>
      `${apiUrl}/api/subOperationMedia/deleteImage/${recordId}`,
    toItem: (record) => ({
      recordId: record.so_img_id,
      path: record.image_url,
      name: record.original_filename || getName(record.image_url, "Image"),
      operation: record.sub_operation_name,
      type: record.file_type,
    }),
  },
  helperVideos: {
    list: (id) => `${apiUrl}/api/helperOpMedia/getVideos/${id}`,
    remove: ({ recordId, b2FileId }) =>
      `${apiUrl}/api/helperOpMedia/deleteVideo/${recordId}/${b2FileId}`,
    toItem: (record) => ({
      recordId: record.helper_video_id,
      b2FileId: record.b2_file_id,
      isVideo: true,
      path: record.video_url,
      name: record.original_file_name || getName(record.video_url, "Video"),
      operation: record.helper_operation?.operation_name,
      styleId: record.helper_operation?.style_id,
    }),
  },
  helperImages: {
    list: (id) => `${apiUrl}/api/helperOpMedia/getImages/${id}`,
    remove: ({ recordId }) =>
      `${apiUrl}/api/helperOpMedia/deleteImage/${recordId}`,
    toItem: (record) => ({
      recordId: record.helper_image_id,
      path: record.image_url,
      name: record.original_file_name || getName(record.image_url, "Image"),
      operation: record.helper_operation?.operation_name,
      styleId: record.helper_operation?.style_id,
    }),
  },
  techPacks: {
    list: (id) => `${apiUrl}/api/subOperationMedia/getStyleTechPacks/${id}`,
    remove: ({ recordId }) =>
      `${apiUrl}/api/subOperationMedia/deleteTechPack/${recordId}`,
    toItem: (record) => ({
      recordId: record.so_tech_id,
      path: record.tech_pack_url,
      name: record.original_filename || getName(record.tech_pack_url, "Tech pack"),
    }),
  },
};

export const loadMedia = async (listKey, id) => {
  const list = MEDIA_LISTS[listKey];
  try {
    const { data } = await axios.get(list.list(id), { withCredentials: true });
    return (data.data ?? []).map((record) => {
      const item = list.toItem(record);
      return {
        ...item,
        id: `${listKey}-${item.recordId}`,
        listKey,
        size: Number(record.file_size) || 0,
        date: record.createdAt ?? record.created_at ?? record.uploaded_at,
        url: item.path ? getFileUrl(item.path) : "",
      };
    });
  } catch (error) {
    // The server also answers "not found" when there are no files
    if (error.response?.status === 404) return [];
    throw error;
  }
};

export const deleteMedia = (item) =>
  axios.delete(MEDIA_LISTS[item.listKey].remove(item), { withCredentials: true });
