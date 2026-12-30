import { getStyleImages } from "../../utils/styles";
import RowActions from "../ui/RowActions";
import { FactoryBadge, SeasonBadge } from "./StyleBadges";
import StyleImage from "./StyleImage";

// Below 1280 px the factory is shown by its code, and the description moves
// under the style name, so the table fits without scrolling sideways
const COLUMNS = [
  { name: "Style no" },
  { name: "Style name" },
  { name: "Factory" },
  { name: "Customer" },
  { name: "Season" },
  { name: "Description", className: "hidden xl:table-cell" },
];

const StyleTable = ({
  styles,
  canManage,
  deletingId,
  onOpen,
  onEnlarge,
  onEdit,
  onDelete,
}) => (
  <div className="card overflow-x-auto">
    <table className="w-full">
      <thead className="table-head">
        <tr>
          {COLUMNS.map(({ name, className = "" }) => (
            <th
              key={name}
              scope="col"
              className={`whitespace-nowrap px-2 py-2.5 text-left first:pl-5 xl:px-3 ${className}`}
            >
              {name}
            </th>
          ))}
          {canManage && (
            <th scope="col" className="py-2.5 pl-3 pr-5 text-right">
              Actions
            </th>
          )}
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-200">
        {styles.map((style) => {
          const images = getStyleImages(style);
          const isDeleting = deletingId === style.style_id;
          return (
            <tr
              key={style.style_id}
              className={isDeleting ? "opacity-50" : undefined}
            >
              <td className="py-2 pl-5 pr-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={!images.length}
                    aria-label={`Enlarge the drawing of ${style.style_no}`}
                    className="h-11 w-14 shrink-0 overflow-hidden rounded-md border border-gray-200 transition-colors duration-150 enabled:hover:border-blue-600 disabled:cursor-default"
                    onClick={() => onEnlarge(style)}
                  >
                    <StyleImage images={images} compact />
                  </button>
                  <button
                    type="button"
                    className="min-w-16 break-words text-left font-semibold text-blue-700 hover:underline"
                    onClick={() => onOpen(style)}
                  >
                    {style.style_no}
                  </button>
                </div>
              </td>
              <td className="px-2 py-2 xl:px-3 text-gray-900">
                <span className="line-clamp-2" title={style.style_name}>
                  {style.style_name}
                </span>
                {/* Below xl, where the description has no column */}
                <span
                  className="line-clamp-1 text-gray-600 xl:hidden"
                  title={style.style_description || undefined}
                >
                  {style.style_description?.trim()}
                </span>
              </td>
              <td className="px-2 py-2 xl:px-3 text-gray-700">
                <span className="hidden xl:inline">
                  {style.factory?.factory_name || "N/A"}
                </span>
                <span className="xl:hidden">
                  <FactoryBadge factory={style.factory} />
                </span>
              </td>
              <td className="px-2 py-2 xl:px-3 text-gray-700">
                <span
                  className="line-clamp-2"
                  title={style.customer?.customer_name}
                >
                  {style.customer?.customer_name || "N/A"}
                </span>
              </td>
              <td className="max-w-28 px-2 py-2 xl:max-w-40 xl:px-3">
                <SeasonBadge season={style.season} />
              </td>
              <td className="hidden max-w-40 px-2 py-2 text-gray-700 xl:table-cell xl:px-3">
                <p
                  className="truncate"
                  title={style.style_description || undefined}
                >
                  {style.style_description?.trim() || "N/A"}
                </p>
              </td>
              {canManage && (
                <td className="py-2 pl-3 pr-4">
                  <RowActions
                    type="style"
                    name={style.style_no}
                    disabled={isDeleting}
                    onEdit={() => onEdit(style)}
                    onDelete={() => onDelete(style)}
                  />
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

export default StyleTable;
