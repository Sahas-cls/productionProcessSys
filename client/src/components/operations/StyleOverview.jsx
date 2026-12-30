import { useState } from "react";
import { LuMaximize2 } from "react-icons/lu";
import { downloadFile, getStyleImages } from "../../utils/styles";
import { SeasonBadge } from "../admin/StyleBadges";
import StyleImage from "../admin/StyleImage";
import FilePreview from "../ui/FilePreview";
import MetricTile from "../ui/MetricTile";

const Fact = ({ label, isLoading, children }) => (
  <div className="min-w-0">
    <dt className="text-xs text-gray-600">{label}</dt>
    <dd className="mt-0.5 font-medium text-gray-900 [overflow-wrap:anywhere]">
      {isLoading ? <span className="skeleton block h-4 w-24" /> : children || "N/A"}
    </dd>
  </div>
);

// Heading of the operations of one style.
// details: the style with its drawing, factory, customer and season. Undefined
// while loading. metrics: [label, value, tone]. children: the actions
const StyleOverview = ({ style, details, metrics, children }) => {
  const [viewerIndex, setViewerIndex] = useState(null);
  const images = getStyleImages({ ...details, style_no: style.style_no });
  const isLoading = details === undefined;
  const description = style.style_description?.trim();

  return (
    <section className="card flex flex-col gap-4 p-4 sm:flex-row sm:gap-5">
      <button
        type="button"
        disabled={!images.length}
        aria-label={`Enlarge the drawing of ${style.style_no}`}
        className="group relative h-32 w-full shrink-0 overflow-hidden rounded-lg border border-gray-200 transition-colors duration-150 enabled:hover:border-blue-600 disabled:cursor-default sm:w-40"
        onClick={() => setViewerIndex(0)}
      >
        {isLoading ? (
          <span className="skeleton block h-full rounded-none" />
        ) : (
          <StyleImage images={images} compact />
        )}
        {images.length > 0 && (
          <span className="absolute right-1.5 top-1.5 rounded-md border border-gray-200 bg-white/95 p-1 text-gray-600 group-hover:text-blue-700">
            <LuMaximize2 size={13} />
          </span>
        )}
      </button>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <h1 className="page-title [overflow-wrap:anywhere]">
              Style {style.style_no || "(no number)"}
            </h1>
            <p className="mt-0.5 text-sm text-gray-600 [overflow-wrap:anywhere]">
              <span className="font-medium text-gray-900">
                {style.style_name || "No name"}
              </span>
              {description && ` · ${description}`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">{children}</div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <dl className="flex flex-wrap gap-x-8 gap-y-2">
            <Fact label="Factory" isLoading={isLoading}>
              {details?.factory?.factory_name}
            </Fact>
            <Fact label="Customer" isLoading={isLoading}>
              {details?.customer?.customer_name}
            </Fact>
            <Fact label="Season" isLoading={isLoading}>
              {details?.season && <SeasonBadge season={details.season} />}
            </Fact>
          </dl>
          <dl
            className={
              metrics.length > 1
                ? `grid w-full grid-cols-3 gap-2 sm:w-auto ${
                    metrics.length > 3 ? "sm:grid-cols-5" : ""
                  }`
                : ""
            }
          >
            {metrics.map(([label, value, tone]) => (
              <MetricTile
                key={label}
                label={label}
                value={value}
                tone={tone}
                className={metrics.length > 3 ? "sm:min-w-[104px]" : "sm:min-w-32"}
              />
            ))}
          </dl>
        </div>
      </div>

      {viewerIndex !== null && (
        <FilePreview
          canZoom
          items={images}
          index={viewerIndex}
          onChange={setViewerIndex}
          onClose={() => setViewerIndex(null)}
          onDownload={downloadFile}
        />
      )}
    </section>
  );
};

export default StyleOverview;
