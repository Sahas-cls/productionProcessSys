import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  LuDownload,
  LuPlus,
  LuSearch,
  LuShirt,
  LuX,
} from "react-icons/lu";
import useCustomer from "../../hooks/useCustomer";
import useFactories from "../../hooks/useFactories";
import useSeasons from "../../hooks/useSeasons";
import { useStyleFilters } from "../../hooks/useStyleFilters";
import useStyles from "../../hooks/useStyles";
import { useScrollReturn } from "../../hooks/useScrollReturn";
import { useStoredView } from "../../hooks/useStoredView";
import {
  alertNotAllowed,
  confirmDelete,
  toastError,
  toastSuccess,
} from "../../utils/dialogs";
import { downloadExcel } from "../../utils/downloadExcel";
import {
  downloadFile,
  filterStyles,
  getOptions,
  getSeasonKey,
  getStyleImages,
  PAGE_SIZE,
  SORTS,
} from "../../utils/styles";
import PageHeader from "../PageHeader";
import FilePreview from "../ui/FilePreview";
import Pagination from "../ui/Pagination";
import { EmptyState, ErrorState, SkeletonRows } from "../ui/States";
import ViewSwitch from "../ui/ViewSwitch";
import StyleCard from "./StyleCard";
import StyleDrawer from "./StyleDrawer";
import StyleFilters from "./StyleFilters";
import StylePreview from "./StylePreview";
import StyleTable from "./StyleTable";

const apiUrl = import.meta.env.VITE_API_URL;
const VIEW_KEY = "styleView";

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

const AddStyle = ({ userRole }) => {
  const canManage = userRole === "Admin" || userRole === "SuperAdmin";
  const navigate = useNavigate();
  const { stylesList, isLoading, error, refresh } = useStyles();
  const { factories, loading: factoriesLoading } = useFactories();
  const { customerList } = useCustomer();
  const { seasonsList } = useSeasons();
  const {
    state: filters,
    hasFilters,
    setFilters,
    clearFilters,
    setPage,
    openStyle,
    closeStyle,
  } = useStyleFilters();

  const [view, setView] = useStoredView(VIEW_KEY);
  // { style } while the form is open. No style means a new one
  const [form, setForm] = useState(null);
  // { style, index } of the drawing that is enlarged
  const [viewer, setViewer] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  // Operations per style. Null until loaded, empty if that failed
  const [counts, setCounts] = useState(null);
  const top = useRef(null);

  const styles = useMemo(() => stylesList ?? [], [stylesList]);
  const matches = useMemo(() => filterStyles(styles, filters), [styles, filters]);

  const factoryOptions = useMemo(
    () =>
      getOptions(styles, ({ factory_id, factory }) => ({
        id: factory_id.toString(),
        name: factory?.factory_name,
      })),
    [styles],
  );
  const customerOptions = useMemo(
    () =>
      getOptions(styles, ({ customer_id, customer }) => ({
        id: customer_id.toString(),
        name: customer?.customer_name,
      })),
    [styles],
  );
  const seasonOptions = useMemo(
    () =>
      getOptions(styles, (style) => ({
        id: getSeasonKey(style),
        name: style.season?.season.trim(),
      })).map((option) => ({
        ...option,
        count: matches.filter((style) => getSeasonKey(style) === option.id)
          .length,
      })),
    [styles, matches],
  );

  const visible = useMemo(() => {
    const inSeason = filters.season
      ? matches.filter((style) => getSeasonKey(style) === filters.season)
      : matches;
    const { compare } = SORTS[filters.sort];
    return compare ? [...inSeason].sort(compare) : inSeason;
  }, [matches, filters.season, filters.sort]);

  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const page = Math.min(pageCount, Math.max(1, parseInt(filters.page) || 1));
  const firstIndex = (page - 1) * PAGE_SIZE;
  const pageStyles = visible.slice(firstIndex, firstIndex + PAGE_SIZE);

  // Keep the styles on screen while the list is refreshed after a change
  const isFirstLoad = !stylesList && !(error && !isLoading);
  const isReady = Boolean(stylesList) && !error;
  useScrollReturn(isReady);
  const opened = styles.find(
    ({ style_id }) => style_id.toString() === filters.style,
  );
  const isPreviewOpen = isReady && Boolean(opened) && !form;

  const loadCounts = useCallback(async () => {
    try {
      const response = await axios.get(`${apiUrl}/api/layout/getLayouts`, {
        withCredentials: true,
      });
      setCounts(
        Object.fromEntries(
          response.data.data.map((style) => [style.style_id, style]),
        ),
      );
    } catch (err) {
      console.error("Error fetching operation counts:", err);
      setCounts({});
    }
  }, []);

  useEffect(() => {
    if (isPreviewOpen && !counts) loadCounts();
  }, [isPreviewOpen, counts, loadCounts]);

  const handlePage = (next) => {
    setPage(next);
    top.current?.scrollIntoView({ block: "start" });
  };

  const handleExcel = async () => {
    setIsDownloading(true);
    try {
      await downloadExcel("/api/styles/getExcel", "styles.xlsx");
    } catch (err) {
      console.error("Excel download failed:", err);
      toastError(
        "Excel file not downloaded",
        "Check your connection and try again.",
      );
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDelete = async (style) => {
    const { style_id, style_no, style_name } = style;
    const isConfirmed = await confirmDelete(
      "Delete this style?",
      "A style that has operations, layouts, helpers or files can't be deleted. Its own images are deleted with it. This can't be undone.",
      { record: `${style_no} · ${style_name}`, confirmText: "Delete Style" },
    );
    if (!isConfirmed) return;

    setDeletingId(style_id);
    try {
      await axios.delete(`${apiUrl}/api/styles/deleteStyle/${style_id}`, {
        withCredentials: true,
      });
      toastSuccess("Style deleted", `${style_no} · ${style_name}`);
      closeStyle();
      await refresh();
    } catch (err) {
      const res = err.response;
      console.error("Error deleting style:", err);
      if (res?.status === 401) {
        await alertNotAllowed();
        navigate("/");
        return;
      }
      toastError(
        "Style not deleted",
        (res?.status < 500 && res.data?.message) ||
          (res
            ? "The server refused to delete it. Other records may still depend on it."
            : "The server could not be reached. Check your connection."),
      );
    } finally {
      setDeletingId(null);
    }
  };

  const enlarge = (style, index = 0) => setViewer({ style, index });
  const viewerImages = viewer ? getStyleImages(viewer.style) : [];

  const addButton = canManage && (
    <button
      type="button"
      className="btn btn-primary"
      onClick={() => setForm({})}
    >
      <LuPlus size={18} />
      Add Style
    </button>
  );

  return (
    <div className="px-4 py-6 md:px-8">
      <PageHeader
        title="Styles"
        intro={
          canManage
            ? "Manage garment styles, drawings and files"
            : "Garment styles, drawings and files"
        }
      >
        <button
          type="button"
          className="btn btn-success"
          disabled={isDownloading}
          onClick={handleExcel}
        >
          <LuDownload size={16} />
          {isDownloading ? "Preparing..." : "Download Excel"}
        </button>
        {addButton}
      </PageHeader>

      <StyleFilters
        filters={filters}
        factories={factoryOptions}
        customers={customerOptions}
        seasons={seasonOptions}
        onChange={setFilters}
      />

      <div
        ref={top}
        className="mt-5 flex scroll-mt-24 flex-wrap items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-3">
          <p aria-live="polite" className="text-sm text-gray-600">
            {isReady && (
              <>
                <span className="font-semibold text-gray-900">
                  {hasFilters
                    ? `${visible.length} of ${plural(styles.length, "style")}`
                    : plural(styles.length, "style")}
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
        <div className="flex items-center gap-3">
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
          <ViewSwitch view={view} onChange={setView} />
        </div>
      </div>

      <div className="mt-4">
        {isFirstLoad &&
          (view === "grid" ? (
            <SkeletonCards />
          ) : (
            <div className="card">
              <SkeletonRows label="Loading styles" />
            </div>
          ))}

        {error && !isLoading && (
          <ErrorState
            title="Styles could not be loaded"
            text="Check your connection and try again."
            onRetry={refresh}
          />
        )}

        {isReady &&
          visible.length > 0 &&
          (view === "grid" ? (
            <ul className="style-grid">
              {pageStyles.map((style) => (
                <StyleCard
                  key={style.style_id}
                  style={style}
                  canManage={canManage}
                  isDeleting={deletingId === style.style_id}
                  onOpen={() => openStyle(style.style_id)}
                  onEnlarge={() => enlarge(style)}
                  onEdit={() => setForm({ style })}
                  onDelete={() => handleDelete(style)}
                />
              ))}
            </ul>
          ) : (
            <StyleTable
              styles={pageStyles}
              canManage={canManage}
              deletingId={deletingId}
              onOpen={({ style_id }) => openStyle(style_id)}
              onEnlarge={enlarge}
              onEdit={(style) => setForm({ style })}
              onDelete={handleDelete}
            />
          ))}

        {isReady && (
          <Pagination page={page} pageCount={pageCount} onChange={handlePage} />
        )}

        {isReady &&
          visible.length === 0 &&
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
              text={
                canManage
                  ? "Add the first style to get started."
                  : "An administrator has not added any styles."
              }
            >
              {addButton}
            </EmptyState>
          ))}
      </div>

      {isPreviewOpen && (
        <StylePreview
          key={opened.style_id}
          style={opened}
          counts={counts?.[opened.style_id]}
          canManage={canManage}
          onEnlarge={(index) => enlarge(opened, index)}
          onEdit={() => setForm({ style: opened })}
          onDelete={() => handleDelete(opened)}
          onClose={closeStyle}
        />
      )}

      {form && (
        <StyleDrawer
          style={form.style}
          factories={factoriesLoading ? null : factories}
          customers={customerList}
          seasons={seasonsList}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null);
            refresh();
          }}
        />
      )}

      {viewer && (
        <FilePreview
          canZoom
          items={viewerImages}
          index={viewer.index}
          onChange={(index) => setViewer({ ...viewer, index })}
          onClose={() => setViewer(null)}
          onDownload={downloadFile}
        />
      )}
    </div>
  );
};

export default AddStyle;
