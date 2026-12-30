import { LuArrowRight } from "react-icons/lu";
import { getStyleImages } from "../utils/styles";
import { FactoryBadge, SeasonBadge } from "./admin/StyleBadges";
import StyleImage from "./admin/StyleImage";

const cell = "px-2 py-2 xl:px-3";

// Table view of StyleCatalogue. The style number and the button open the style.
// Below 1280 px the factory moves under the customer, so the table fits
const StyleCatalogueTable = ({
  styles,
  getFacts,
  getWarning,
  openLabel,
  renderAction,
  onOpen,
  onEnlarge,
}) => (
  <div className="card overflow-x-auto">
    <table className="w-full">
      <thead className="table-head">
        <tr className="text-left">
          <th scope="col" className="whitespace-nowrap py-2.5 pl-5 pr-3">
            Style no
          </th>
          <th scope="col" className={cell}>Style name</th>
          <th scope="col" className={`${cell} hidden xl:table-cell`}>
            Factory
          </th>
          <th scope="col" className={cell}>Customer</th>
          <th scope="col" className={cell}>Season</th>
          {getFacts(styles[0]).map(([label]) => (
            <th key={label} scope="col" className={`${cell} text-right`}>
              {label}
            </th>
          ))}
          <th scope="col" className="py-2.5 pl-2 pr-4 text-right xl:pr-5">
            Actions
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-200">
        {styles.map((style) => {
          const images = getStyleImages(style);
          const description = style.style_description?.trim();
          return (
            <tr key={style.style_id} className="focus-within:bg-blue-50">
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
                    {style.style_no || "No number"}
                  </button>
                </div>
              </td>
              <td className={`${cell} text-gray-900`}>
                <span className="line-clamp-2" title={style.style_name}>
                  {style.style_name || "No name"}
                </span>
                {description && (
                  <span className="line-clamp-1 text-gray-600" title={description}>
                    {description}
                  </span>
                )}
                {getWarning?.(style) && (
                  <span className="mt-0.5 inline-block rounded-md bg-amber-50 px-1.5 py-0.5 text-xs font-semibold text-amber-800">
                    {getWarning(style)}
                  </span>
                )}
              </td>
              <td className={`${cell} hidden xl:table-cell`}>
                {style.factory ? <FactoryBadge factory={style.factory} /> : "N/A"}
              </td>
              <td className={`${cell} text-gray-700`}>
                <span className="line-clamp-2" title={style.customer?.customer_name}>
                  {style.customer?.customer_name || "N/A"}
                </span>
                {style.factory && (
                  <span className="mt-1 inline-block xl:hidden">
                    <FactoryBadge factory={style.factory} />
                  </span>
                )}
              </td>
              <td className={`${cell} max-w-28 xl:max-w-40`}>
                {style.season ? <SeasonBadge season={style.season} /> : "N/A"}
              </td>
              {getFacts(style).map(([label, value]) => (
                <td
                  key={label}
                  className={`${cell} text-right font-semibold tabular-nums text-gray-900`}
                >
                  {value}
                </td>
              ))}
              <td className="py-2 pl-2 pr-4 xl:pr-5">
                <div className="flex items-center justify-end gap-1.5">
                  {renderAction?.(style)}
                  <button
                    type="button"
                    aria-label={`${openLabel} of ${style.style_no}`}
                    title={openLabel}
                    className="btn btn-tint btn-sm whitespace-nowrap hover:border-blue-600 hover:bg-blue-600 hover:text-white active:border-blue-800 active:bg-blue-800"
                    onClick={() => onOpen(style)}
                  >
                    <LuArrowRight size={15} className="xl:hidden" />
                    <span className="hidden xl:inline">{openLabel}</span>
                  </button>
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

export default StyleCatalogueTable;
