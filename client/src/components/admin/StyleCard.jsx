import { LuFileText, LuMaximize2, LuUsers } from "react-icons/lu";
import { getStyleImages } from "../../utils/styles";
import RowActions from "../ui/RowActions";
import { FactoryBadge, SeasonBadge } from "./StyleBadges";
import StyleImage from "./StyleImage";

// The whole card opens the preview. Its other buttons lie above that area.
const StyleCard = ({
  style,
  canManage,
  isDeleting,
  onOpen,
  onEnlarge,
  onEdit,
  onDelete,
}) => {
  const images = getStyleImages(style);
  const files = Number(style.attachment_count) || 0;
  const customer = style.customer?.customer_name || "N/A";

  return (
    <li
      className={`card group relative flex min-w-0 flex-col overflow-hidden transition duration-200 focus-within:border-blue-400 hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-raised has-[h2_button:focus-visible]:ring-2 has-[h2_button:focus-visible]:ring-focus has-[h2_button:focus-visible]:ring-offset-2 ${
        isDeleting ? "opacity-50" : ""
      }`}
    >
      <div className="relative aspect-[4/3] border-b border-gray-200">
        <StyleImage images={images} />
        {images.length > 0 && (
          <button
            type="button"
            aria-label={`Enlarge the drawing of ${style.style_no}`}
            title="Enlarge drawing"
            className="absolute right-2 top-2 z-10 rounded-lg border border-gray-200 bg-white/95 p-2 text-gray-600 shadow-card transition-colors duration-150 hover:border-blue-600 hover:text-blue-700"
            onClick={onEnlarge}
          >
            <LuMaximize2 size={15} />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h2 className="min-w-0 font-display text-lg font-bold leading-6 tracking-tight text-gray-900 [overflow-wrap:anywhere]">
            <button
              type="button"
              // Covers the card, so the full names are its tooltip
              title={`${style.style_name}\n${customer}`}
              className="text-left transition-colors duration-150 after:absolute after:inset-0 after:rounded-xl focus-visible:ring-0 focus-visible:ring-offset-0 group-hover:text-blue-700"
              onClick={onOpen}
            >
              {style.style_no}
            </button>
          </h2>
          <FactoryBadge factory={style.factory} />
        </div>
        <p className="mt-0.5 line-clamp-2 font-medium text-gray-700 [overflow-wrap:anywhere]">
          {style.style_name}
        </p>
        <p className="truncate text-gray-500">
          {style.style_description?.trim() || "No description"}
        </p>
        <p className="mt-3 flex items-start gap-1.5 text-gray-700">
          <LuUsers size={14} className="mt-0.5 shrink-0 text-gray-500" />
          <span className="line-clamp-2 [overflow-wrap:anywhere]">
            {customer}
          </span>
        </p>
      </div>

      <div className="flex min-h-12 items-center justify-between gap-2 border-t border-gray-200 bg-gray-50 px-4 py-1.5">
        <div className="flex min-w-0 items-center gap-2">
          <SeasonBadge season={style.season} />
          {files > 0 && (
            <span
              className="flex shrink-0 items-center gap-1 text-xs font-medium text-gray-600"
              title={`${files} ${files === 1 ? "file" : "files"}`}
            >
              <LuFileText size={14} />
              {files}
            </span>
          )}
        </div>
        {canManage && (
          <div className="relative z-10 -mr-2 shrink-0">
            <RowActions
              type="style"
              name={style.style_no}
              disabled={isDeleting}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </div>
        )}
      </div>
    </li>
  );
};

export default StyleCard;
