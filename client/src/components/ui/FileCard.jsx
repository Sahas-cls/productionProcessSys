import { LuDownload, LuTrash2 } from "react-icons/lu";
import { formatDate, formatFileSize, formatLength, getExtension } from "../../utils/format";
import FileThumbnail from "./FileThumbnail";

// Photo or video in a grid. Delete is only shown when onDelete is given
const FileCard = ({ item, onOpen, onDownload, onDelete }) => (
  <article className="card group flex min-w-0 flex-col overflow-hidden transition duration-200 hover:border-blue-400 hover:shadow-raised">
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${item.isVideo ? "Play" : "Open"} ${item.name}`}
      className="relative block focus-visible:ring-inset focus-visible:ring-offset-0"
    >
      <FileThumbnail item={item} />
      <span className="absolute left-2 top-2 rounded bg-gray-900/75 px-1.5 py-0.5 text-[11px] font-medium text-white">
        {getExtension(item.name) ?? (item.isVideo ? "VIDEO" : "IMAGE")}
      </span>
    </button>
    <div className="p-3">
      <div className="flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <h3 title={item.name} className="truncate font-semibold text-gray-900">
            {item.name}
          </h3>
          <p className="mt-0.5 truncate text-xs text-gray-600">
            {[
              formatFileSize(item.size),
              item.seconds && formatLength(item.seconds),
              formatDate(item.date),
            ]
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
        {onDelete && (
          <button
            type="button"
            className="icon-btn icon-btn-danger"
            title="Delete"
            aria-label={`Delete ${item.name}`}
            onClick={onDelete}
          >
            <LuTrash2 size={16} />
          </button>
        )}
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

export default FileCard;
