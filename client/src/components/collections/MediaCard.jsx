import { Link } from "react-router-dom";
import { LuDownload, LuFolder, LuImage, LuPlay, LuTrash2 } from "react-icons/lu";
import { formatDate, formatFileSize } from "../../utils/format";
import ActionMenu from "../ui/ActionMenu";
import FileName from "../ui/FileName";
import FileThumbnail from "../ui/FileThumbnail";
import MediaTypeBadge from "./MediaTypeBadge";

// Photo or video of a collection, which is named when item.collectionName is set. The whole card opens it.
// onDelete: missing for users who may not
const MediaCard = ({ item, to, onDownload, onDelete }) => {
  const { name, description, isVideo } = item;
  return (
    <li className="card group relative flex min-w-0 flex-col transition duration-200 focus-within:z-10 focus-within:border-blue-400 hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-raised has-[h2_a:focus-visible]:ring-2 has-[h2_a:focus-visible]:ring-focus has-[h2_a:focus-visible]:ring-offset-2">
      <div className="relative overflow-hidden rounded-t-xl border-b border-gray-200">
        <FileThumbnail item={item} isWhole />
        <MediaTypeBadge item={item} />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-1">
          <h2 className="min-w-0 text-sm font-semibold leading-5 text-gray-900 [overflow-wrap:anywhere]">
            <Link
              to={to}
              title={name}
              className="line-clamp-2 transition-colors duration-150 after:absolute after:inset-0 after:rounded-xl focus-visible:ring-0 focus-visible:ring-offset-0 group-hover:text-blue-700"
            >
              <FileName name={name} />
            </Link>
          </h2>
          <div className="relative -mr-2 -mt-1 shrink-0">
            <ActionMenu
              label={`Actions for ${name}`}
              items={[
                { label: "Download", icon: <LuDownload size={16} />, onSelect: onDownload },
                onDelete && {
                  label: "Delete",
                  icon: <LuTrash2 size={16} />,
                  danger: true,
                  onSelect: onDelete,
                },
              ].filter(Boolean)}
            />
          </div>
        </div>
        <p
          title={description}
          className={`mt-1 line-clamp-2 min-h-10 leading-5 [overflow-wrap:anywhere] ${
            description ? "text-gray-700" : "text-gray-500"
          }`}
        >
          {description || "No description"}
        </p>
        {item.collectionName && (
          <p
            title={item.collectionName}
            className="mt-auto flex items-center gap-1.5 pt-2 text-gray-700"
          >
            <LuFolder size={14} className="shrink-0 text-gray-500" />
            <span className="truncate">{item.collectionName}</span>
          </p>
        )}
        <p className={`text-xs text-gray-600 ${item.collectionName ? "pt-1" : "mt-auto pt-2"}`}>
          {[formatDate(item.date), formatFileSize(item.size)].filter(Boolean).join(" · ")}
        </p>
        <span aria-hidden="true" className="btn btn-tint card-action mt-3">
          {isVideo ? <LuPlay size={14} className="fill-current" /> : <LuImage size={15} />}
          {isVideo ? "Watch demonstration" : "View image"}
        </span>
      </div>
    </li>
  );
};

export default MediaCard;
