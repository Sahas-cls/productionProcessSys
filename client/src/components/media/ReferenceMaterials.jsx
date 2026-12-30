import { LuDownload, LuTrash2, LuUpload } from "react-icons/lu";
import { formatDate, formatFileSize } from "../../utils/format";
import FileName from "../ui/FileName";
import FileThumbnail from "../ui/FileThumbnail";

// All videos and images of the operation. Choosing one shows it in the main
// area. The file actions stay small, so they do not compete with it.
// onUpload, onDelete: missing for users who may not
const ReferenceMaterials = ({
  items,
  currentId,
  onChoose,
  onDownload,
  onUpload,
  onDelete,
}) => (
  <section className="card p-4 sm:p-5">
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <h2 className="section-title">Reference materials</h2>
      <p className="mr-auto text-gray-600">
        {[
          [items.filter(({ isVideo }) => isVideo).length, "video"],
          [items.filter(({ isVideo }) => !isVideo).length, "image"],
        ]
          .map(([count, noun]) => `${count} ${noun}${count === 1 ? "" : "s"}`)
          .join(" · ")}
      </p>
      {onUpload && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onUpload}>
          <LuUpload size={14} />
          Upload media
        </button>
      )}
    </div>

    {items.length > 0 && (
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => {
          const isCurrent = item.id === currentId;
          const noun = item.isVideo ? "Video" : "Image";
          return (
            <li
              key={item.id}
              className={`flex min-w-0 items-center gap-1 rounded-lg border p-2 transition-colors duration-150 ${
                isCurrent
                  ? "border-blue-600 bg-blue-50"
                  : "border-gray-200 hover:border-blue-400"
              }`}
            >
              <button
                type="button"
                aria-pressed={isCurrent}
                aria-label={`Show ${noun.toLowerCase()} ${item.name}`}
                className="group flex min-w-0 flex-1 items-center gap-3 rounded-md text-left"
                onClick={() => onChoose(item)}
              >
                <span className="w-24 shrink-0 overflow-hidden rounded-md">
                  <FileThumbnail item={item} isSmall />
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={`block text-xs font-semibold ${
                      item.isVideo ? "text-blue-700" : "text-cyan-800"
                    }`}
                  >
                    {noun}
                    {isCurrent && " · Showing"}
                  </span>
                  <span
                    title={item.name}
                    // The one that is shown has its whole name, also without a mouse
                    className={`font-medium leading-[18px] text-gray-900 [overflow-wrap:anywhere] ${
                      isCurrent ? "" : "line-clamp-2"
                    }`}
                  >
                    <FileName name={item.name} />
                  </span>
                  <span className="block truncate text-xs text-gray-600">
                    {[formatFileSize(item.size), formatDate(item.date)]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
              </button>
              <span className="flex shrink-0 flex-col">
                <button
                  type="button"
                  className="icon-btn p-2.5 sm:p-2"
                  title="Download"
                  aria-label={`Download ${item.name}`}
                  onClick={() => onDownload(item)}
                >
                  <LuDownload size={15} />
                </button>
                {onDelete && (
                  <button
                    type="button"
                    className="icon-btn icon-btn-danger p-2.5 sm:p-2"
                    title="Delete"
                    aria-label={`Delete ${item.name}`}
                    onClick={() => onDelete(item)}
                  >
                    <LuTrash2 size={15} />
                  </button>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    )}
  </section>
);

export default ReferenceMaterials;
