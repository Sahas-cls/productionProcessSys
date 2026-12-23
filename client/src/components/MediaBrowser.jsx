import { useCallback, useEffect, useMemo, useState } from "react";
import { useOutletContext, useParams } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import axios from "axios";
import {
  LuDownload,
  LuImages,
  LuSearch,
  LuTrash2,
  LuUpload,
} from "react-icons/lu";
import PageHeader from "./PageHeader";
import UploadDialog from "./UploadDialog";
import FilePreview from "./ui/FilePreview";
import FileThumbnail from "./ui/FileThumbnail";
import SearchInput from "./ui/SearchInput";
import { EmptyState, ErrorState, SkeletonGrid } from "./ui/States";
import { authConfig, getMediaUrl } from "../data/folderKinds";
import { confirmDelete, toastError, toastSuccess } from "../utils/dialogs";
import { formatDate, formatFileSize, getErrorMessage } from "../utils/format";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "video", label: "Videos" },
  { value: "image", label: "Images" },
];

const SORTS = {
  newest: (a, b) => new Date(b.date) - new Date(a.date),
  oldest: (a, b) => new Date(a.date) - new Date(b.date),
  name: (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }),
  largest: (a, b) => b.size - a.size,
};

const toItem = (media, isVideo, kind, version) => ({
  id: media[kind.mediaKey],
  isVideo,
  name: media.file_name ?? "Untitled",
  description: media.description,
  size: Number(media.file_size) || 0,
  type: media.mime_type,
  date: media.created_at ?? media.createdAt,
  url: getMediaUrl(media.media_url, version),
});

const getExtension = (item) =>
  item.name.match(/\.(\w{2,4})$/)?.[1].toUpperCase() ??
  (item.isVideo ? "VIDEO" : "IMAGE");

const FileCard = ({ item, onOpen, onDownload, onDelete }) => (
  <article className="card group flex flex-col overflow-hidden transition duration-150 hover:border-gray-300 hover:shadow-raised">
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${item.isVideo ? "Play" : "Open"} ${item.name}`}
      className="relative block focus-visible:ring-inset focus-visible:ring-offset-0"
    >
      <FileThumbnail item={item} />
      <span className="absolute left-2 top-2 rounded bg-gray-900/75 px-1.5 py-0.5 text-[11px] font-medium text-white">
        {getExtension(item)}
      </span>
    </button>
    <div className="p-3">
      <div className="flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <h3 title={item.name} className="truncate font-medium text-gray-900">
            {item.name}
          </h3>
          <p className="mt-0.5 truncate text-xs text-gray-500">
            {[formatFileSize(item.size), formatDate(item.date)]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <button
          type="button"
          className="icon-btn"
          title="Download"
          aria-label={`Download ${item.name}`}
          onClick={onDownload}
        >
          <LuDownload size={16} />
        </button>
        <button
          type="button"
          className="icon-btn icon-btn-danger"
          title="Delete"
          aria-label={`Delete ${item.name}`}
          onClick={onDelete}
        >
          <LuTrash2 size={16} />
        </button>
      </div>
      {item.description && (
        <p
          title={item.description}
          className="mt-1.5 line-clamp-2 text-xs text-gray-600"
        >
          {item.description}
        </p>
      )}
    </div>
  </article>
);

const MediaBrowser = ({ kind }) => {
  const { folderId } = useParams();
  const setPageName = useOutletContext();
  const [folderName, setFolderName] = useState("");
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [openId, setOpenId] = useState(null);
  // null when closed, otherwise the files dropped on the page
  const [uploadFiles, setUploadFiles] = useState(null);

  const fetchMedia = useCallback(async () => {
    try {
      const { data } = await axios.get(kind.listMedia(folderId), authConfig());
      if (data.status !== "Ok") throw new Error(data.message);
      const version = Date.now();
      setItems([
        ...(data.images ?? []).map((media) =>
          toItem(media, false, kind, version),
        ),
        ...(data.videos ?? []).map((media) =>
          toItem(media, true, kind, version),
        ),
      ]);
      setStatus("ready");
    } catch (error) {
      console.error("Error fetching media:", error);
      setErrorMessage(
        getErrorMessage(error, "Check your connection and try again."),
      );
      setStatus("error");
    }
  }, [kind, folderId]);

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  useEffect(() => {
    let isCurrent = true;
    axios
      .get(kind.getFolder(folderId), { withCredentials: true })
      .then(({ data }) => {
        if (!isCurrent) return;
        const name = data.data?.folder_name ?? "Folder";
        setFolderName(name);
        setPageName(name);
      })
      .catch((error) => {
        console.error("Error fetching folder:", error);
        if (isCurrent) setFolderName("Folder");
      });
    return () => {
      isCurrent = false;
      setPageName(null);
    };
  }, [kind, folderId, setPageName]);

  const matches = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return items
      .filter(
        (item) =>
          item.name.toLowerCase().includes(keyword) ||
          item.description?.toLowerCase().includes(keyword),
      )
      .sort(SORTS[sort]);
  }, [items, search, sort]);

  const isInFilter = (item, value) =>
    value === "all" || item.isVideo === (value === "video");
  const visibleItems = matches.filter((item) => isInFilter(item, filter));
  const openIndex = visibleItems.findIndex((item) => item.id === openId);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    noClick: true,
    noKeyboard: true,
    disabled: uploadFiles !== null || openIndex >= 0,
    onDrop: (accepted, refused) =>
      setUploadFiles([...accepted, ...refused.map(({ file }) => file)]),
  });

  const handleDownload = (item) => {
    if (!item.url) {
      toastError("Download failed", "This file has no download link.");
      return;
    }
    const link = document.createElement("a");
    link.href = item.url.split("?")[0];
    link.download = item.name;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleDelete = async (item) => {
    const isConfirmed = await confirmDelete(
      "Delete this file?",
      `"${item.name}" will be deleted. This can't be undone.`,
    );
    if (!isConfirmed) return;
    try {
      await axios.delete(kind.deleteMedia(item.id), authConfig());
      setOpenId(null);
      toastSuccess("File deleted", item.name);
      fetchMedia();
    } catch (error) {
      toastError("File not deleted", getErrorMessage(error));
    }
  };

  return (
    <div
      {...getRootProps()}
      className="relative min-h-[calc(100vh-4rem)] px-4 py-6 md:px-8"
    >
      <input {...getInputProps()} />
      {isDragActive && (
        <div className="pointer-events-none absolute inset-3 z-20 flex items-center justify-center rounded-xl border-2 border-dashed border-blue-500 bg-blue-50/90">
          <p className="flex items-center gap-2 text-sm font-medium text-blue-700">
            <LuUpload size={18} />
            Drop to upload to {folderName || "this folder"}
          </p>
        </div>
      )}

      <PageHeader
        title={folderName || "\u00a0"}
        intro={
          status === "ready"
            ? `${items.length} ${items.length === 1 ? "file" : "files"}`
            : "\u00a0"
        }
      >
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setUploadFiles([])}
        >
          <LuUpload size={16} />
          Upload
        </button>
      </PageHeader>

      <div className="mb-4 mt-6 flex flex-wrap items-center gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search files"
        />
        <div role="group" aria-label="File type" className="tabs">
          {FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={`tab ${filter === value ? "tab-active bg-white shadow-sm" : ""}`}
            >
              {label}{" "}
              <span className="ml-0.5 text-xs font-normal tabular-nums text-gray-500">
                {matches.filter((item) => isInFilter(item, value)).length}
              </span>
            </button>
          ))}
        </div>
        <select
          aria-label="Sort files"
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          className="form-input !w-auto sm:ml-auto"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="name">Name A to Z</option>
          <option value="largest">Largest first</option>
        </select>
      </div>

      {status === "loading" && <SkeletonGrid media />}
      {status === "error" && (
        <ErrorState
          title="Files could not be loaded"
          text={errorMessage}
          onRetry={() => {
            setStatus("loading");
            fetchMedia();
          }}
        />
      )}
      {status === "ready" && visibleItems.length > 0 && (
        <div className="file-grid">
          {visibleItems.map((item) => (
            <FileCard
              key={item.id}
              item={item}
              onOpen={() => setOpenId(item.id)}
              onDownload={() => handleDownload(item)}
              onDelete={() => handleDelete(item)}
            />
          ))}
        </div>
      )}
      {status === "ready" &&
        visibleItems.length === 0 &&
        (items.length === 0 ? (
          <EmptyState
            icon={<LuImages size={22} />}
            title="This folder is empty"
            text="Drop photos and videos here, or use the button to choose them."
          >
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setUploadFiles([])}
            >
              <LuUpload size={16} />
              Upload
            </button>
          </EmptyState>
        ) : (
          <EmptyState
            icon={<LuSearch size={22} />}
            title="No matching files"
            text="Try another search or file type."
          >
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setSearch("");
                setFilter("all");
              }}
            >
              Show all files
            </button>
          </EmptyState>
        ))}

      {openIndex >= 0 && (
        <FilePreview
          items={visibleItems}
          index={openIndex}
          onChange={(index) => setOpenId(visibleItems[index].id)}
          onClose={() => setOpenId(null)}
          onDownload={handleDownload}
          onDelete={handleDelete}
        />
      )}
      {uploadFiles && (
        <UploadDialog
          kind={kind}
          folderId={folderId}
          folderName={folderName}
          initialFiles={uploadFiles}
          onUploaded={fetchMedia}
          onClose={() => setUploadFiles(null)}
        />
      )}
    </div>
  );
};

export default MediaBrowser;
