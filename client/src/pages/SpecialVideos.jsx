import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { LuRefreshCw, LuSearch, LuUpload, LuVideo } from "react-icons/lu";
import PageHeader from "../components/PageHeader";
import FileCard from "../components/ui/FileCard";
import FilePreview from "../components/ui/FilePreview";
import SearchInput from "../components/ui/SearchInput";
import {
  EmptyState,
  ErrorState,
  SkeletonGrid,
} from "../components/ui/States";
import { useAuth } from "../hooks/useAuth";
import { describeError } from "../utils/apiError";
import { confirmDelete, toastError, toastSuccess } from "../utils/dialogs";
import { downloadFile, getFileUrl } from "../utils/styles";

const videosUrl = `${import.meta.env.VITE_API_URL}/api/specialOp`;
const config = { withCredentials: true };
// The server sends 20 videos unless it is asked for more
const MAX_VIDEOS = 500;

const toItem = (video) => ({
  id: video.video_id,
  isVideo: true,
  name: video.video_name || video.original_filename || "Video",
  fileName: video.original_filename || video.video_name || "video",
  description: video.video_description,
  type: video.mime_type,
  size: video.file_size,
  seconds: video.video_duration,
  date: video.created_at,
  url: video.media_url ? getFileUrl(video.media_url.replace(/^\//, "")) : "",
});

const download = (item) => downloadFile({ url: item.url, name: item.fileName });

const SpecialVideos = () => {
  const { user } = useAuth();
  const canDelete = ["Admin", "SuperAdmin"].includes(user?.userRole);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState("loading");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState(null);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const { data } = await axios.get(`${videosUrl}/get-special-videos`, {
        ...config,
        params: { limit: MAX_VIDEOS },
      });
      const videos = data.data?.videos ?? [];
      setItems(videos.map(toItem));
      setTotal(data.data?.total ?? videos.length);
      setStatus("ready");
    } catch (error) {
      console.error("Error fetching special videos:", error);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    const words = search.toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter(({ name, description }) => {
      const text = `${name} ${description ?? ""}`.toLowerCase();
      return words.every((word) => text.includes(word));
    });
  }, [items, search]);
  const openIndex = visible.findIndex(({ id }) => id === openId);

  const handleDelete = async (item) => {
    const isConfirmed = await confirmDelete(
      "Delete this video?",
      "The video is removed from the library.",
      { record: item.name },
    );
    if (!isConfirmed) return;
    try {
      await axios.delete(`${videosUrl}/delete-video/${item.id}`, config);
      setOpenId(null);
      setItems((list) => list.filter(({ id }) => id !== item.id));
      setTotal((count) => count - 1);
      toastSuccess("Video deleted", item.name);
    } catch (error) {
      console.error("Video was not deleted:", error);
      toastError("Video not deleted", describeError(error, "Please try again."));
    }
  };

  const uploadLink = (
    <Link to="/special-videos/upload-new-video" className="btn btn-primary">
      <LuUpload size={16} />
      Upload video
    </Link>
  );

  return (
    <div className="px-4 py-6 md:px-8">
      <PageHeader title="Special Videos" intro="The videos that you uploaded">
        <button
          type="button"
          className="btn btn-secondary"
          disabled={status === "loading"}
          onClick={load}
        >
          <LuRefreshCw size={16} />
          Refresh
        </button>
        {uploadLink}
      </PageHeader>

      {status === "ready" && items.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search videos"
          />
          <p aria-live="polite" className="text-sm text-gray-600">
            {search.trim()
              ? `${visible.length} of ${items.length} videos`
              : total > items.length
                ? `The newest ${items.length} of ${total} videos`
                : `${items.length} ${items.length === 1 ? "video" : "videos"}`}
          </p>
        </div>
      )}

      <div className="mt-6">
        {status === "loading" ? (
          <SkeletonGrid />
        ) : status === "error" ? (
          <ErrorState
            title="Videos could not be loaded"
            text="Check your connection and try again."
            onRetry={load}
          />
        ) : visible.length ? (
          <div className="file-grid">
            {visible.map((item) => (
              <FileCard
                key={item.id}
                item={item}
                onOpen={() => setOpenId(item.id)}
                onDownload={() => download(item)}
                onDelete={canDelete ? () => handleDelete(item) : undefined}
              />
            ))}
          </div>
        ) : items.length ? (
          <EmptyState
            icon={<LuSearch size={22} />}
            title="No matching videos"
            text={`Nothing matches "${search.trim()}".`}
          >
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setSearch("")}
            >
              Clear search
            </button>
          </EmptyState>
        ) : (
          <EmptyState
            icon={<LuVideo size={22} />}
            title="No videos yet"
            text="Videos that you record or upload appear here."
          >
            {uploadLink}
          </EmptyState>
        )}
      </div>

      {openIndex >= 0 && (
        <FilePreview
          canRotate
          items={visible}
          index={openIndex}
          onChange={(index) => setOpenId(visible[index].id)}
          onClose={() => setOpenId(null)}
          onDownload={download}
          onDelete={canDelete ? handleDelete : undefined}
        />
      )}
    </div>
  );
};

export default SpecialVideos;
