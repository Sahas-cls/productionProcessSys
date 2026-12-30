import { useMemo, useRef, useState } from "react";
import { LuArrowRight, LuMaximize2, LuRotateCw, LuSearch, LuShirt, LuUsers, LuX } from "react-icons/lu";
import { useScrollReturn } from "../hooks/useScrollReturn";
import { useStoredView } from "../hooks/useStoredView";
import { useStyleFilters } from "../hooks/useStyleFilters";
import { formatDate } from "../utils/format";
import {
  downloadFile,
  filterStyles,
  getOptions,
  getSeasonKey,
  getStyleImages,
  PAGE_SIZE,
  SORTS,
} from "../utils/styles";
import { FactoryBadge, SeasonBadge } from "./admin/StyleBadges";
import StyleFilters from "./admin/StyleFilters";
import StyleImage from "./admin/StyleImage";
import PageHeader from "./PageHeader";
import StyleCatalogueTable from "./StyleCatalogueTable";
import FilePreview from "./ui/FilePreview";
import MetricTile from "./ui/MetricTile";
import Pagination from "./ui/Pagination";
import { EmptyState, ErrorState, SkeletonRows } from "./ui/States";
import ViewSwitch from "./ui/ViewSwitch";

const plural = (count, noun) => `${count} ${noun}${count === 1 ? "" : "s"}`;

const SkeletonCards = () => (
  <div role="status" aria-label="Loading styles" className="style-grid">
    {Array.from({ length: 8 }, (_, index) => (
      <div key={index} className="card overflow-hidden">
        <div className="skeleton aspect-[4/3] rounded-none" />
        <div className="space-y-2.5 p-4">
          <div className="skeleton h-5 w-20" />
          <div className="skeleton h-3 w-28" />
          <div className="skeleton h-3 w-24" />
        </div>
      </div>
    ))}
  </div>
);

// The whole card opens the style. Its other buttons lie above that area
const CatalogueCard = ({
  style,
  openLabel,
  facts,
  note,
  warning,
  action,
  onOpen,
  onEnlarge,
}) => {
  const images = getStyleImages(style);
  const customer = style.customer?.customer_name;
  return (
    <li className="card group relative flex min-w-0 flex-col transition duration-200 focus-within:border-blue-400 hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-raised has-[h2_button:focus-visible]:ring-2 has-[h2_button:focus-visible]:ring-focus has-[h2_button:focus-visible]:ring-offset-2">
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-xl border-b border-gray-200">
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
        {note && (
          <span className="absolute left-2 top-2 rounded-md bg-blue-600 px-2 py-0.5 text-xs font-semibold text-white">
            {note}
          </span>
        )}
        {warning && (
          <span className="absolute bottom-2 left-2 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">
            {warning}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h2 className="min-w-0 font-display text-lg font-bold leading-6 tracking-tight text-gray-900 [overflow-wrap:anywhere]">
            <button
              type="button"
              title={[style.style_name, customer].filter(Boolean).join("\n")}
              aria-label={`${openLabel} of ${style.style_no}`}
              className="text-left transition-colors duration-150 after:absolute after:inset-0 after:rounded-xl focus-visible:ring-0 focus-visible:ring-offset-0 group-hover:text-blue-700"
              onClick={onOpen}
            >
              {style.style_no || "No number"}
            </button>
          </h2>
          {style.factory && <FactoryBadge factory={style.factory} />}
        </div>
        <p className="mt-0.5 line-clamp-2 font-medium text-gray-700 [overflow-wrap:anywhere]">
          {style.style_name || "No name"}
        </p>
        <p className="truncate text-gray-600" title={style.style_description}>
          {style.style_description?.trim() || "No description"}
        </p>
        {customer && (
          <p className="mt-3 flex items-start gap-1.5 text-gray-700">
            <LuUsers size={14} className="mt-0.5 shrink-0 text-gray-500" />
            <span className="line-clamp-2 [overflow-wrap:anywhere]">
              {customer}
            </span>
          </p>
        )}
        {/* At the bottom, so the boxes of one row line up */}
        <dl
          className={`mt-auto grid gap-2 pt-3 ${facts.length > 1 ? "grid-cols-2" : ""}`}
        >
          {facts.map(([label, value, tone, shortLabel]) => (
            <MetricTile
              key={label}
              label={label}
              shortLabel={shortLabel}
              value={value}
              tone={tone}
            />
          ))}
        </dl>
        {/* The card is the button; this shows what it does. Follows the button
            in the heading, not the other buttons of the card */}
        <div className="mt-3 flex items-center gap-1.5">
          <span aria-hidden="true" className="btn btn-tint card-action min-w-0 flex-1">
            {openLabel}
            <LuArrowRight size={15} />
          </span>
          {action && <div className="relative z-10 -mr-1 shrink-0">{action}</div>}
        </div>
      </div>

      <div className="flex min-h-12 items-center justify-between gap-2 rounded-b-xl border-t border-gray-200 bg-gray-50 px-4 py-1.5">
        <div className="flex min-w-0 items-center gap-2 text-xs text-gray-600">
          {style.season && <SeasonBadge season={style.season} />}
          <span className="shrink-0 whitespace-nowrap">
            {formatDate(style.createdAt)}
          </span>
        </div>
      </div>
    </li>
  );
};

// Style cards with search, filters, sorting and pages. All of that is kept in
// the address. Used by the pages that start with choosing a style.
// getFacts(style): [label, value, tone, shortLabel] for each tinted box
// getText(style): more searchable text
// getNote(style): tag on the drawing. getWarning(style): what the style lacks
// renderAction(style): small button beside opening it
// storageKey: under which the view and the filters are remembered
const StyleCatalogue = ({
  title,
  intro,
  styles,
  error,
  isLoading,
  onRefresh,
  openLabel,
  onOpen,
  getFacts,
  getText,
  getNote,
  getWarning,
  renderAction,
  emptyText,
  storageKey,
  children,
}) => {
  const { state: filters, hasFilters, setFilters, clearFilters, setPage } =
    useStyleFilters(`${storageKey}Filters`);
  const [view, setView] = useStoredView(`${storageKey}View`);
  // { style, index } of the drawing that is enlarged
  const [viewer, setViewer] = useState(null);
  const top = useRef(null);

  const all = useMemo(() => styles ?? [], [styles]);
  const matches = useMemo(
    () => filterStyles(all, filters, getText),
    [all, filters, getText],
  );
  const factories = getOptions(all, ({ factory_id, factory }) => ({
    id: String(factory_id),
    name: factory?.factory_name,
  }));
  const customers = getOptions(all, ({ customer_id, customer }) => ({
    id: String(customer_id),
    name: customer?.customer_name,
  }));
  const seasons = getOptions(all, (style) => ({
    id: getSeasonKey(style),
    name: style.season?.season.trim(),
  })).map((option) => ({
    ...option,
    count: matches.filter((style) => getSeasonKey(style) === option.id).length,
  }));

  const visible = filters.season
    ? matches.filter((style) => getSeasonKey(style) === filters.season)
    : matches;
  const { compare } = SORTS[filters.sort];
  const sorted = compare ? [...visible].sort(compare) : visible;
  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const page = Math.min(pageCount, Math.max(1, parseInt(filters.page) || 1));
  const firstIndex = (page - 1) * PAGE_SIZE;
  const pageStyles = sorted.slice(firstIndex, firstIndex + PAGE_SIZE);

  const isReady = Boolean(styles) && !error;
  useScrollReturn(isReady);

  const summary = (
    <div className="flex flex-wrap items-center gap-3">
      <p aria-live="polite" className="text-sm text-gray-600">
        {isReady && (
          <>
            <span className="font-semibold text-gray-900">
              {hasFilters
                ? `${sorted.length} of ${plural(all.length, "style")}`
                : plural(all.length, "style")}
            </span>
            {pageCount > 1 &&
              `, showing ${firstIndex + 1} to ${firstIndex + pageStyles.length}`}
          </>
        )}
      </p>
      {hasFilters && (
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={clearFilters}
        >
          <LuX size={14} />
          Clear all filters
        </button>
      )}
    </div>
  );
  const sortSelect = (
    <select
      aria-label="Sort styles"
      value={filters.sort}
      onChange={(event) => setFilters({ sort: event.target.value })}
      className="form-input w-40"
    >
      {Object.entries(SORTS).map(([id, { label }]) => (
        <option key={id} value={id}>
          {label}
        </option>
      ))}
    </select>
  );

  return (
    <div className="px-4 py-6 md:px-8">
      <PageHeader title={title} intro={intro}>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={isLoading}
          onClick={onRefresh}
        >
          <LuRotateCw size={16} className={isLoading ? "animate-spin" : ""} />
          Refresh
        </button>
        {children}
      </PageHeader>

      <StyleFilters
        alsoCtrlB
        filters={filters}
        factories={factories}
        customers={customers}
        seasons={seasons}
        onChange={setFilters}
        end={
          <>
            {sortSelect}
            <ViewSwitch view={view} onChange={setView} />
          </>
        }
        summary={summary}
      />

      <div ref={top} className="mt-4 scroll-mt-24">
        {!styles &&
          !(error && !isLoading) &&
          (view === "table" ? (
            <div className="card">
              <SkeletonRows label="Loading styles" />
            </div>
          ) : (
            <SkeletonCards />
          ))}

        {error && !isLoading && (
          <ErrorState
            title="Styles could not be loaded"
            text="Check your connection and try again."
            onRetry={onRefresh}
          />
        )}

        {isReady && pageStyles.length > 0 && view === "table" && (
          <StyleCatalogueTable
            styles={pageStyles}
            getWarning={getWarning}
            getFacts={getFacts}
            openLabel={openLabel}
            renderAction={renderAction}
            onOpen={onOpen}
            onEnlarge={(style) => setViewer({ style, index: 0 })}
          />
        )}

        {isReady && pageStyles.length > 0 && view === "grid" && (
          <ul className="style-grid">
            {pageStyles.map((style) => (
              <CatalogueCard
                key={style.style_id}
                style={style}
                openLabel={openLabel}
                facts={getFacts(style)}
                note={getNote?.(style)}
                warning={getWarning?.(style)}
                action={renderAction?.(style)}
                onOpen={() => onOpen(style)}
                onEnlarge={() => setViewer({ style, index: 0 })}
              />
            ))}
          </ul>
        )}

        {isReady && (
          <Pagination
            page={page}
            pageCount={pageCount}
            onChange={(next) => {
              setPage(next);
              top.current?.scrollIntoView({ block: "start" });
            }}
          />
        )}

        {isReady &&
          !sorted.length &&
          (hasFilters ? (
            <EmptyState
              icon={<LuSearch size={22} />}
              title="No matching styles"
              text="No style matches the search and filters. Clear a filter to see more."
            />
          ) : (
            <EmptyState
              icon={<LuShirt size={22} />}
              title="No styles yet"
              text={emptyText}
            />
          ))}
      </div>

      {viewer && (
        <FilePreview
          canZoom
          items={getStyleImages(viewer.style)}
          index={viewer.index}
          onChange={(index) => setViewer({ ...viewer, index })}
          onClose={() => setViewer(null)}
          onDownload={downloadFile}
        />
      )}
    </div>
  );
};

export default StyleCatalogue;
