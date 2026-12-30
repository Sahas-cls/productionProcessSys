import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  LuChevronsDownUp,
  LuChevronsUpDown,
  LuPlus,
  LuSearch,
  LuUsers,
} from "react-icons/lu";
import useCustomer from "../../hooks/useCustomer";
import useSeasons from "../../hooks/useSeasons";
import {
  alertNotAllowed,
  confirmDelete,
  toastError,
  toastSuccess,
} from "../../utils/dialogs";
import { groupSeasons } from "../../utils/seasons";
import PageHeader from "../PageHeader";
import SearchInput from "../ui/SearchInput";
import { EmptyState, ErrorState } from "../ui/States";
import SeasonDrawer from "./SeasonDrawer";
import SeasonGroup from "./SeasonGroup";

const apiUrl = import.meta.env.VITE_API_URL;
const NONE = new Set();

const plural = (count, noun) => `${count} ${noun}${count === 1 ? "" : "s"}`;

const SkeletonGroups = () => (
  <div
    role="status"
    aria-label="Loading seasons"
    className="grid gap-4 xl:grid-cols-2"
  >
    {Array.from({ length: 4 }, (_, index) => (
      <div key={index} className="card">
        <div className="flex items-center gap-3 border-b border-gray-200 px-5 py-4">
          <div className="skeleton h-9 w-9 rounded-full" />
          <div className="skeleton h-3 w-32" />
        </div>
        <div className="grid grid-cols-2 gap-3 p-4">
          <div className="skeleton h-16" />
          <div className="skeleton h-16" />
        </div>
      </div>
    ))}
  </div>
);

const AddSeason = ({ userRole }) => {
  const canManage = userRole === "Admin" || userRole === "SuperAdmin";
  const customerData = useCustomer();
  const seasonData = useSeasons();
  const { customerList } = customerData;
  const { seasonsList, seasonRefresh } = seasonData;
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  // IDs of closed customers. A search starts with every match open and leaves
  // the normal view as it was
  const [closed, setClosed] = useState(NONE);
  const [closedInSearch, setClosedInSearch] = useState(NONE);
  // { season, customerId } while the form is open. No season means a new one
  const [form, setForm] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const keyword = search.trim().toLowerCase();
  const allGroups = useMemo(
    () => groupSeasons(customerList ?? [], seasonsList ?? [], ""),
    [customerList, seasonsList],
  );
  const groups = useMemo(
    () => groupSeasons(customerList ?? [], seasonsList ?? [], keyword),
    [customerList, seasonsList, keyword],
  );
  const [closedIds, setClosedIds] = keyword
    ? [closedInSearch, setClosedInSearch]
    : [closed, setClosed];

  const loading = customerData.loading || seasonData.loading;
  const error = customerData.error || seasonData.error;
  // Keep the groups on screen while the list is refreshed after a change
  const isFirstLoad = loading && !(customerList && seasonsList);
  const isReady = !isFirstLoad && !error;

  const total = plural(seasonsList?.length ?? 0, "season");
  const shown = groups.reduce((sum, group) => sum + group.seasons.length, 0);
  // Two separate columns, each read downwards, so a tall group leaves no gap
  // beside it. On smaller screens they stack into one A-Z list
  const half = Math.ceil(groups.length / 2);
  const customerCount = plural(groups.length, "customer");

  const handleSearch = (value) => {
    setSearch(value);
    setClosedInSearch(NONE);
  };

  const toggle = (id) => {
    const next = new Set(closedIds);
    if (!next.delete(id)) next.add(id);
    setClosedIds(next);
  };

  const handleRetry = () => {
    if (customerData.error) customerData.refresh();
    if (seasonData.error) seasonRefresh();
  };

  const handleSaved = (customerId) => {
    setForm(null);
    // Show the saved season, even if its customer was closed
    const next = new Set(closed);
    next.delete(customerId);
    setClosed(next);
    seasonRefresh();
  };

  const handleDelete = async ({ season_id, season }, customerName) => {
    const isConfirmed = await confirmDelete(
      "Delete this season?",
      "A season that still has styles or layouts can't be deleted. This can't be undone.",
      { record: `${season} · ${customerName}`, confirmText: "Delete Season" },
    );
    if (!isConfirmed) return;

    setDeletingId(season_id);
    try {
      await axios.delete(`${apiUrl}/api/seasons/deleteSeason/${season_id}`, {
        withCredentials: true,
      });
      toastSuccess("Season deleted", `${season} · ${customerName}`);
      await seasonRefresh();
    } catch (err) {
      const res = err.response;
      console.error("Season operation error:", err);
      if (res?.status === 401) {
        await alertNotAllowed();
        navigate("/");
        return;
      }
      toastError(
        "Season not deleted",
        (res?.status < 500 && res.data?.message) ||
          (res
            ? "The server refused to delete it. Other records may still depend on it."
            : "The server could not be reached. Check your connection."),
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    // The space at the bottom leaves room for the menu of the last season
    <div className="px-4 pb-16 pt-6 md:px-8">
      <PageHeader
        title="Seasons"
        intro={
          canManage
            ? "Manage seasons for each customer"
            : "Seasons for each customer"
        }
      >
        {canManage && isReady && allGroups.length > 0 && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setForm({})}
          >
            <LuPlus size={18} />
            Add Season
          </button>
        )}
      </PageHeader>

      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
        <SearchInput
          value={search}
          onChange={handleSearch}
          placeholder="Customer, season or ID"
        />
        {isReady && (
          <p aria-live="polite" className="text-sm text-gray-600">
            {keyword
              ? `${shown} of ${total}, ${customerCount}`
              : `${total}, ${customerCount}`}
          </p>
        )}
        {isReady && groups.length > 1 && (
          <div className="flex gap-2 sm:ml-auto">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={groups.every(({ id }) => !closedIds.has(id))}
              onClick={() => setClosedIds(NONE)}
            >
              <LuChevronsUpDown size={16} />
              Expand All
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={groups.every(({ id }) => closedIds.has(id))}
              onClick={() => setClosedIds(new Set(groups.map(({ id }) => id)))}
            >
              <LuChevronsDownUp size={16} />
              Collapse All
            </button>
          </div>
        )}
      </div>

      <div className="mt-4">
        {isFirstLoad && <SkeletonGroups />}

        {error && !loading && (
          <ErrorState
            title="Seasons could not be loaded"
            text="Check your connection and try again."
            onRetry={handleRetry}
          />
        )}

        {isReady && groups.length > 0 && (
          <div className="grid items-start gap-4 xl:grid-cols-2">
            {[groups.slice(0, half), groups.slice(half)].map((column, index) => (
              <div key={index} className="min-w-0 space-y-4 empty:hidden">
                {column.map((group) => (
                  <SeasonGroup
                    key={group.id}
                    group={group}
                    isOpen={!closedIds.has(group.id)}
                    canManage={canManage}
                    deletingId={deletingId}
                    onToggle={() => toggle(group.id)}
                    onAdd={() => setForm({ customerId: group.id })}
                    onEdit={(season) => setForm({ season })}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            ))}
          </div>
        )}

        {isReady &&
          groups.length === 0 &&
          (keyword ? (
            <EmptyState
              icon={<LuSearch size={22} />}
              title="No matching seasons"
              text={`Nothing matches "${search.trim()}".`}
            >
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleSearch("")}
              >
                Clear search
              </button>
            </EmptyState>
          ) : (
            <EmptyState
              icon={<LuUsers size={22} />}
              title="No customers yet"
              text={
                canManage
                  ? "Seasons belong to a customer. Add a customer first."
                  : "An administrator has not added any customers."
              }
            >
              {canManage && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => navigate("/customer")}
                >
                  Go to Customers
                </button>
              )}
            </EmptyState>
          ))}
      </div>

      {form && (
        <SeasonDrawer
          {...form}
          customers={allGroups}
          onClose={() => setForm(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
};

export default AddSeason;
