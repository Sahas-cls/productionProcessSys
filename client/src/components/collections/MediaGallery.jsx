import { LuImage, LuLayoutGrid, LuPlay, LuSearch } from "react-icons/lu";
import { FILE_SORTS, isMatch, plural } from "../../utils/collections";
import { downloadFile } from "../../utils/styles";
import Pagination from "../ui/Pagination";
import SearchInput from "../ui/SearchInput";
import { EmptyState } from "../ui/States";
import MediaCard from "./MediaCard";

const PAGE_SIZE = 24;
const TYPES = [
  { id: "all", label: "All media", icon: <LuLayoutGrid size={15} />, has: () => true },
  {
    id: "videos",
    label: "Videos",
    icon: <LuPlay size={14} className="fill-current" />,
    has: ({ isVideo }) => isVideo,
  },
  { id: "images", label: "Images", icon: <LuImage size={15} />, has: ({ isVideo }) => !isVideo },
];

// Files with tabs, search, order and pages.
// params, change: see useAddressParams. getLink(item): address of its viewer
const MediaGallery = ({ items, params, change, getLink, canDelete, onDelete }) => {
  const search = params.get("q") ?? "";
  const type = TYPES.find(({ id }) => id === params.get("type")) ?? TYPES[0];
  const sort = params.get("sort") in FILE_SORTS ? params.get("sort") : "newest";
  const keyword = search.trim().toLowerCase();
  const matches = items.filter((item) => isMatch(item, keyword));
  const visible = matches.filter(type.has).sort(FILE_SORTS[sort].compare);
  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const page = Math.min(pageCount, Math.max(1, parseInt(params.get("page")) || 1));

  return (
    <>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <SearchInput
          value={search}
          onChange={(q) => change({ q, page: "" })}
          placeholder="Search files"
        />
        <div role="group" aria-label="File type" className="tabs max-sm:w-full">
          {TYPES.map(({ id, label, icon, has }) => {
            const isActive = id === type.id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={isActive}
                onClick={() => change({ type: id === "all" ? "" : id, page: "" })}
                className={`tab flex min-h-9 items-center justify-center gap-1.5 whitespace-nowrap max-sm:flex-1 max-sm:px-1.5 ${
                  isActive ? "tab-active bg-white shadow-card" : ""
                }`}
              >
                <span className="max-sm:hidden">{icon}</span>
                {label}
                <span
                  className={`rounded-full px-1.5 text-xs leading-5 tabular-nums ${
                    isActive ? "bg-blue-600 text-white" : "bg-white text-gray-700"
                  }`}
                >
                  {matches.filter(has).length}
                </span>
              </button>
            );
          })}
        </div>
        <select
          aria-label="Sort files"
          value={sort}
          onChange={(event) => change({ sort: event.target.value, page: "" })}
          className="form-input !w-auto"
        >
          {Object.entries(FILE_SORTS).map(([id, { label }]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        <p aria-live="polite" className="ml-auto text-sm font-semibold text-gray-900">
          {visible.length === items.length
            ? plural(items.length, "file")
            : `${visible.length} of ${plural(items.length, "file")}`}
        </p>
      </div>

      {visible.length > 0 ? (
        <>
          <ul className="style-grid mt-4">
            {visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((item) => (
              <MediaCard
                key={item.id}
                item={item}
                to={getLink(item)}
                onDownload={() => downloadFile(item)}
                onDelete={canDelete(item) ? () => onDelete(item) : undefined}
              />
            ))}
          </ul>
          <Pagination
            page={page}
            pageCount={pageCount}
            onChange={(next) => {
              change({ page: String(next) });
              window.scrollTo(0, 0);
            }}
          />
        </>
      ) : (
        <div className="mt-4">
          <EmptyState
            icon={<LuSearch size={22} />}
            title="No matching files"
            text="Try another search or file type."
          >
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => change({ q: "", type: "", page: "" })}
            >
              Show all files
            </button>
          </EmptyState>
        </div>
      )}
    </>
  );
};

export default MediaGallery;
