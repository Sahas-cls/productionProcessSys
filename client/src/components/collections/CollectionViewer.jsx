import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LuChevronLeft, LuChevronRight, LuDownload, LuTrash2 } from "react-icons/lu";
import { formatDate, formatFileSize, getExtension } from "../../utils/format";
import { downloadFile } from "../../utils/styles";
import PlaylistPanel from "../media/PlaylistPanel";
import ReferenceImage from "../media/ReferenceImage";
import VideoPlayer from "../media/VideoPlayer";
import BackLink from "../ui/BackLink";
import FileName from "../ui/FileName";
import FilePreview from "../ui/FilePreview";
import FileThumbnail from "../ui/FileThumbnail";

// Kept while the user moves from one video to the next
const DEFAULT_SETTINGS = { speed: 1, isLooping: false, isMuted: false, volume: 1 };

const Fact = ({ label, children }) => (
  <div className="min-w-0">
    <dt className="text-xs text-gray-600">{label}</dt>
    <dd className="font-medium text-gray-900 [overflow-wrap:anywhere]">{children}</dd>
  </div>
);

const Entry = ({ item, isCurrent, to }) => (
  <li>
    <Link
      to={to}
      replace
      title={item.name}
      aria-current={isCurrent ? "true" : undefined}
      className={`group flex gap-3 border-l-[3px] px-3 py-2.5 transition-colors duration-150 focus-visible:ring-inset focus-visible:ring-offset-0 ${
        isCurrent ? "border-blue-600 bg-blue-50" : "border-transparent hover:bg-gray-50"
      }`}
    >
      <span className="w-24 shrink-0 self-start overflow-hidden rounded-md">
        <FileThumbnail item={item} isSmall />
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={`line-clamp-2 leading-[18px] [overflow-wrap:anywhere] ${
            isCurrent ? "font-semibold text-blue-700" : "font-medium text-gray-900"
          }`}
        >
          <FileName name={item.name} />
        </span>
        <span className="mt-0.5 block text-xs text-gray-600">
          <span className={`font-semibold ${item.isVideo ? "text-blue-700" : "text-cyan-800"}`}>
            {item.isVideo ? "Video" : "Image"}
          </span>
          {" · "}
          {formatDate(item.date)}
        </span>
      </span>
    </Link>
  </li>
);

const StepLink = ({ item, label, getLink, children }) => {
  const className = "btn btn-secondary min-h-11 flex-1 sm:flex-none";
  return item ? (
    <Link
      to={getLink(item)}
      replace
      title={item.name}
      aria-label={`${label}: ${item.name}`}
      className={className}
    >
      {children}
    </Link>
  ) : (
    <button type="button" disabled className={className}>
      {children}
    </button>
  );
};

// One photo or video of a collection, with the others beside it.
// items: all files of the collection, in the order of the gallery
const CollectionViewer = ({ collection, items, item, path, getLink, canDelete, onDelete }) => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [isEnlarged, setIsEnlarged] = useState(false);
  const position = items.indexOf(item);
  const extension = getExtension(item.name);

  // The list can be far down on a phone
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [item.id]);

  return (
    <div className="px-4 py-5 [--media-height:68vh] md:px-8">
      <BackLink to={path} />
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 basis-72">
          <p className="eyebrow [overflow-wrap:anywhere]">{collection.name}</p>
          <h1 className="mt-0.5 font-display text-xl font-bold leading-7 tracking-tight text-gray-900 [overflow-wrap:anywhere] md:text-2xl md:leading-8">
            <FileName name={item.name} />
          </h1>
        </div>
        {items.length > 1 && (
          <div className="flex w-full gap-2 sm:w-auto">
            <StepLink label="Previous file" item={items[position - 1]} getLink={getLink}>
              <LuChevronLeft size={18} />
              Previous
            </StepLink>
            <StepLink label="Next file" item={items[position + 1]} getLink={getLink}>
              Next
              <LuChevronRight size={18} />
            </StepLink>
          </div>
        )}
      </div>

      <div
        className={`mt-4 grid gap-4 ${
          items.length > 1
            ? "xl:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] xl:grid-rows-[auto_1fr] xl:gap-5"
            : ""
        }`}
      >
        <section
          aria-label="Media"
          className="min-w-0 self-start overflow-hidden rounded-xl border border-gray-200 bg-white shadow-card"
        >
          {item.isVideo ? (
            <VideoPlayer
              key={item.id}
              item={item}
              settings={settings}
              onSettings={(change) => setSettings((last) => ({ ...last, ...change }))}
              onDownload={() => downloadFile(item)}
            />
          ) : (
            <ReferenceImage key={item.id} item={item} onEnlarge={() => setIsEnlarged(true)} />
          )}
        </section>

        {items.length > 1 && (
          <PlaylistPanel
            id="collection-playlist"
            label={`Files in ${collection.name}`}
            caption="In this collection"
            title={collection.name}
            position={position + 1}
            count={items.length}
            className="xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:self-start"
          >
            {items.map((entry) => (
              <Entry
                key={entry.id}
                item={entry}
                isCurrent={entry === item}
                to={getLink(entry)}
              />
            ))}
          </PlaylistPanel>
        )}

        <section className="card min-w-0 self-start p-4 sm:p-5 xl:col-start-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1 basis-60">
              <h2 className="section-title">Description</h2>
              <p
                className={`mt-1 whitespace-pre-line text-sm leading-6 [overflow-wrap:anywhere] ${
                  item.description ? "text-gray-800" : "text-gray-500"
                }`}
              >
                {item.description || "No description was added"}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => downloadFile(item)}
              >
                <LuDownload size={16} />
                Download
              </button>
              {canDelete(item) && (
                <button
                  type="button"
                  className="icon-btn icon-btn-danger p-2.5"
                  title="Delete"
                  aria-label={`Delete ${item.name}`}
                  onClick={() => onDelete(item)}
                >
                  <LuTrash2 size={16} />
                </button>
              )}
            </div>
          </div>
          <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-2 border-t border-gray-200 pt-3">
            <Fact label="Type">
              {[item.isVideo ? "Video" : "Image", extension].filter(Boolean).join(" · ")}
            </Fact>
            <Fact label="Uploaded">{formatDate(item.date)}</Fact>
            <Fact label="File size">{formatFileSize(item.size)}</Fact>
          </dl>
        </section>
      </div>

      {isEnlarged && !item.isVideo && (
        <FilePreview
          canZoom
          items={[item]}
          index={0}
          onClose={() => setIsEnlarged(false)}
          onDownload={downloadFile}
        />
      )}
    </div>
  );
};

export default CollectionViewer;
