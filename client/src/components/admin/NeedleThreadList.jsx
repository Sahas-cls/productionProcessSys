import { useMemo, useState } from "react";
import axios from "axios";
import { LuPlus, LuSearch, LuX } from "react-icons/lu";
import { describeError } from "../../utils/apiError";
import { confirmDelete, toastError, toastSuccess } from "../../utils/dialogs";
import { formatDate } from "../../utils/format";
import FilterSelect from "../ui/FilterSelect";
import Pagination from "../ui/Pagination";
import RowActions from "../ui/RowActions";
import SearchInput from "../ui/SearchInput";
import { EmptyState, ErrorState, SkeletonRows } from "../ui/States";
import { NeedleCategoryBadge, ThreadStatusBadge } from "./NeedleThreadBadges";
import NeedleThreadDrawer from "./NeedleThreadDrawer";

const PAGE_SIZE = 25;
const cell = "px-3 py-2 sm:px-5";

// list: search, filter and page, from useListFilters
const NeedleThreadList = ({
  kind,
  records,
  isLoading,
  error,
  onRefresh,
  list,
  form,
  onForm,
}) => {
  const [deletingId, setDeletingId] = useState(null);
  const { idField, nameField, noun, plural, isNeedle } = kind;
  const keyword = list.state.search.trim().toLowerCase();

  const options = useMemo(
    () => kind.filter.getOptions(records),
    [kind, records],
  );
  // The address can hold a value that no record has
  const filter = options.some(({ id }) => id === list.state.filter)
    ? list.state.filter
    : "";
  const isFiltering = Boolean(keyword || filter);

  const visible = useMemo(
    () =>
      records.filter(
        (record) =>
          (!filter || kind.filter.getValue(record) === filter) &&
          [record[nameField], record.description, record.needle_category]
            .join(" ")
            .replace(/-/g, " ")
            .toLowerCase()
            .includes(keyword.replace(/-/g, " ")),
      ),
    [records, kind, nameField, filter, keyword],
  );
  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const page = Math.min(pageCount, Math.max(1, parseInt(list.state.page) || 1));
  const rows = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const isFirstLoad = isLoading && !records.length;
  const isReady = !isFirstLoad && !error;
  const total = `${records.length} ${records.length === 1 ? noun : plural}`;

  const handleDelete = async (record) => {
    const id = record[idField];
    const isConfirmed = await confirmDelete(
      `Delete this ${noun}?`,
      "Operations that use it may lose this setting. This can't be undone.",
      { record: record[nameField], confirmText: `Delete ${kind.title}` },
    );
    if (!isConfirmed) return;

    setDeletingId(id);
    try {
      await axios.delete(kind.deleteUrl(id), { withCredentials: true });
      toastSuccess(`${kind.title} deleted`, record[nameField]);
      await onRefresh();
    } catch (err) {
      console.error(`${kind.title} was not deleted:`, err);
      toastError(
        `${kind.title} not deleted`,
        describeError(
          err,
          "The server refused to delete it. Operations may still use it.",
        ),
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <div className="card mt-4 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-3">
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <SearchInput
              value={list.state.search}
              onChange={(search) => list.setFilters({ search })}
              placeholder={
                isNeedle ? "Search type or category" : "Search name or description"
              }
            />
            {options.length > 1 && (
              <FilterSelect
                {...kind.filter}
                className=""
                value={filter}
                options={options}
                onChange={(value) => list.setFilters({ filter: value })}
              />
            )}
            {isFiltering && (
              <button
                type="button"
                className="btn btn-sm btn-tint"
                onClick={list.clearFilters}
              >
                <LuX size={14} />
                Clear filters
              </button>
            )}
          </div>
          {isReady && (
            <p aria-live="polite" className="text-gray-600">
              {isFiltering ? `${visible.length} of ${total}` : total}
            </p>
          )}
        </div>

        {isFirstLoad && <SkeletonRows label={`Loading ${plural}`} />}

        {error && !isLoading && (
          <div className="p-5">
            <ErrorState
              title="The list could not be loaded"
              text="Check your connection and try again."
              onRetry={onRefresh}
            />
          </div>
        )}

        {isReady && rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="table-head">
                <tr>
                  <th scope="col" className={`${cell} text-left`}>
                    {kind.title}
                  </th>
                  <th
                    scope="col"
                    className={`${cell} text-left ${isNeedle ? "" : "hidden sm:table-cell"}`}
                  >
                    {isNeedle ? "Category" : "Description"}
                  </th>
                  {!isNeedle && (
                    <th scope="col" className={`${cell} text-left`}>
                      Status
                    </th>
                  )}
                  <th
                    scope="col"
                    className={`${cell} hidden text-left md:table-cell`}
                  >
                    Added
                  </th>
                  <th scope="col" className={`${cell} text-right`}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {rows.map((record) => (
                  <tr
                    key={record[idField]}
                    className={`focus-within:bg-blue-50 ${
                      deletingId === record[idField] ? "opacity-50" : ""
                    }`}
                  >
                    <td className={cell}>
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${kind.accentTint} ${kind.accentText}`}
                        >
                          <kind.icon size={16} />
                        </span>
                        <span className="text-[15px] font-semibold text-gray-900 [overflow-wrap:anywhere]">
                          {record[nameField]}
                          {/* Phones have no room for its own column */}
                          {!isNeedle && record.description && (
                            <span className="block text-xs font-normal text-gray-600 sm:hidden">
                              {record.description}
                            </span>
                          )}
                        </span>
                      </div>
                    </td>
                    <td
                      className={`${cell} text-gray-600 [overflow-wrap:anywhere] ${
                        isNeedle ? "" : "hidden sm:table-cell"
                      }`}
                    >
                      {isNeedle ? (
                        <NeedleCategoryBadge category={record.needle_category} />
                      ) : (
                        record.description || "N/A"
                      )}
                    </td>
                    {!isNeedle && (
                      <td className={cell}>
                        <ThreadStatusBadge isActive={record.status} />
                      </td>
                    )}
                    <td
                      className={`${cell} hidden whitespace-nowrap text-gray-600 md:table-cell`}
                    >
                      {formatDate(record.createdAt) || "N/A"}
                    </td>
                    <td className={cell}>
                      <RowActions
                        type={noun}
                        name={record[nameField]}
                        disabled={deletingId === record[idField]}
                        onEdit={() => onForm({ record })}
                        onDelete={() => handleDelete(record)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {isReady && !rows.length && (
          <div className="p-5">
            {isFiltering ? (
              <EmptyState
                icon={<LuSearch size={22} />}
                title={`No matching ${plural}`}
                text="Try another search or filter."
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={list.clearFilters}
                >
                  Clear filters
                </button>
              </EmptyState>
            ) : (
              <EmptyState
                icon={<kind.icon size={22} />}
                title={`No ${plural} yet`}
                text="Add the first one to get started."
              >
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onForm({})}
                >
                  <LuPlus size={18} />
                  Add {kind.title}
                </button>
              </EmptyState>
            )}
          </div>
        )}
      </div>

      {isReady && (
        <Pagination page={page} pageCount={pageCount} onChange={list.setPage} />
      )}

      {form && (
        <NeedleThreadDrawer
          kind={kind}
          record={form.record}
          onClose={() => onForm(null)}
          onSaved={() => {
            onForm(null);
            onRefresh();
          }}
        />
      )}
    </>
  );
};

export default NeedleThreadList;
