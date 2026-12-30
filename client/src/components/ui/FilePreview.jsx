import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  LuChevronLeft,
  LuChevronRight,
  LuCircleAlert,
  LuDownload,
  LuExternalLink,
  LuLoaderCircle,
  LuMaximize,
  LuMinimize,
  LuRotateCwSquare,
  LuTrash2,
  LuX,
} from "react-icons/lu";
import { formatDate, formatFileSize } from "../../utils/format";
import { useDialogBehaviour } from "../../hooks/useDialogBehaviour";
import { toastError } from "../../utils/dialogs";
import ZoomableImage from "./ZoomableImage";

const VIDEO_ERRORS = {
  2: "The connection was lost while loading the video.",
  3: "This video could not be decoded by the browser.",
  4: "This video format can't be played in the browser.",
};

const Viewer = ({ item, canZoom, rotation, onDownload }) => {
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const videoRef = useRef(null);

  // Drop the connection when the viewer closes, or it keeps downloading.
  // The source is set here too, so it comes back if the effect runs again.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.src = item.url;
    return () => {
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [attempt, item.url]);

  if (status === "error") {
    return (
      <div role="alert" className="px-6 text-center text-gray-300">
        <LuCircleAlert size={28} className="mx-auto text-red-400" />
        <p className="mt-3 text-sm font-medium text-white">{error}</p>
        <div className="mt-4 flex justify-center gap-2">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setStatus("loading");
              setAttempt(attempt + 1);
            }}
          >
            Try again
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onDownload}
          >
            <LuDownload size={16} />
            Download
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {status === "loading" && (
        <LuLoaderCircle
          size={32}
          aria-label="Loading"
          className="absolute animate-spin text-gray-400"
        />
      )}
      {item.isVideo ? (
        <video
          key={attempt}
          ref={videoRef}
          controls
          autoPlay
          playsInline
          preload="metadata"
          className="max-h-full max-w-full"
          style={
            rotation
              ? {
                  transform: `rotate(${rotation}deg)`,
                  // Lying on its side, the width has to fit the height
                  ...(rotation % 180 && { maxWidth: "75vh", maxHeight: "90vw" }),
                }
              : undefined
          }
          onLoadedData={() => setStatus("ready")}
          onError={(event) => {
            setError(
              VIDEO_ERRORS[event.currentTarget.error?.code] ??
                "The video could not be loaded.",
            );
            setStatus("error");
          }}
        />
      ) : canZoom ? (
        <ZoomableImage
          key={attempt}
          src={item.url}
          alt={item.name}
          onLoad={() => setStatus("ready")}
          onError={() => {
            setError("The image could not be loaded.");
            setStatus("error");
          }}
        />
      ) : (
        <img
          key={attempt}
          src={item.url}
          alt={item.name}
          className="max-h-full max-w-full object-contain"
          onLoad={() => setStatus("ready")}
          onError={() => {
            setError("The image could not be loaded.");
            setStatus("error");
          }}
        />
      )}
    </>
  );
};

const barButton =
  "inline-flex h-9 items-center gap-2 rounded-lg px-2.5 text-[13px] font-medium text-gray-200 transition-colors duration-150 hover:bg-paper/10 hover:text-white";

// Viewer over the whole page for one file, with previous and next.
// canZoom adds zoom and full screen, for technical drawings. canRotate is for
// videos that a phone stored on their side. Delete is only offered when
// onDelete is given.
const FilePreview = ({
  items,
  index,
  onChange,
  onClose,
  onDownload,
  onDelete,
  canZoom = false,
  canRotate = false,
}) => {
  const ref = useRef(null);
  useDialogBehaviour(ref, onClose);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const FullscreenIcon = isFullscreen ? LuMinimize : LuMaximize;
  const fullscreenLabel = isFullscreen ? "Exit full screen" : "Full screen";
  const item = items[index];
  // { id, degrees } of the video that is turned
  const [turned, setTurned] = useState(null);
  const rotation = turned?.id === item.id ? turned.degrees : 0;
  const hasPrevious = index > 0;
  const hasNext = index < items.length - 1;

  useEffect(() => {
    const handleKeyDown = (event) => {
      // Arrow keys seek while the video itself has focus
      if (event.target instanceof HTMLVideoElement) return;
      if (event.key === "ArrowLeft" && hasPrevious) onChange(index - 1);
      if (event.key === "ArrowRight" && hasNext) onChange(index + 1);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [index, hasPrevious, hasNext, onChange]);

  useEffect(() => {
    const handleChange = () =>
      setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", handleChange);
    return () => document.removeEventListener("fullscreenchange", handleChange);
  }, []);

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={item.name}
      tabIndex={-1}
      className="fixed inset-0 z-50 flex animate-fade-in flex-col bg-gray-950 outline-none"
    >
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2 sm:px-5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-white">{item.name}</p>
          <p className="truncate text-xs text-gray-400">
            {[
              `${index + 1} of ${items.length}`,
              "size" in item && formatFileSize(item.size),
              formatDate(item.date),
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        {canRotate && item.isVideo && (
          <button
            type="button"
            className={barButton}
            title="Rotate"
            aria-label="Rotate"
            onClick={() =>
              setTurned({ id: item.id, degrees: (rotation + 90) % 360 })
            }
          >
            <LuRotateCwSquare size={16} />
          </button>
        )}
        {canZoom && document.fullscreenEnabled && (
          <button
            type="button"
            className={barButton}
            title={fullscreenLabel}
            aria-label={fullscreenLabel}
            onClick={() =>
              isFullscreen
                ? document.exitFullscreen()
                : ref.current.requestFullscreen().catch(() =>
                    toastError(
                      "Full screen did not open",
                      "Your browser refused it. Please try again.",
                    ),
                  )
            }
          >
            <FullscreenIcon size={16} />
          </button>
        )}
        <a
          href={item.url}
          target="_blank"
          rel="noreferrer"
          className={barButton}
          title="Open in a new tab"
          aria-label="Open in a new tab"
        >
          <LuExternalLink size={16} />
        </a>
        <button
          type="button"
          className={barButton}
          onClick={() => onDownload(item)}
        >
          <LuDownload size={16} />
          <span className="hidden sm:inline">Download</span>
        </button>
        {onDelete && (
          <button
            type="button"
            className={barButton}
            title="Delete"
            aria-label="Delete"
            onClick={() => onDelete(item)}
          >
            <LuTrash2 size={16} />
          </button>
        )}
        <button
          type="button"
          className={barButton}
          aria-label="Close"
          title="Close"
          onClick={onClose}
        >
          <LuX size={18} />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center p-2 sm:px-16 sm:py-6">
        <Viewer
          key={item.id}
          item={item}
          canZoom={canZoom}
          rotation={rotation}
          onDownload={() => onDownload(item)}
        />
        {hasPrevious && (
          <button
            type="button"
            aria-label="Previous file"
            className="absolute left-2 rounded-full bg-gray-800/80 p-2.5 text-white hover:bg-gray-700"
            onClick={() => onChange(index - 1)}
          >
            <LuChevronLeft size={20} />
          </button>
        )}
        {hasNext && (
          <button
            type="button"
            aria-label="Next file"
            className="absolute right-2 rounded-full bg-gray-800/80 p-2.5 text-white hover:bg-gray-700"
            onClick={() => onChange(index + 1)}
          >
            <LuChevronRight size={20} />
          </button>
        )}
      </div>

      {item.description && (
        <p className="max-h-24 overflow-y-auto border-t border-white/10 px-5 py-3 text-[13px] text-gray-300">
          {item.description}
        </p>
      )}
    </div>,
    document.body,
  );
};

export default FilePreview;
