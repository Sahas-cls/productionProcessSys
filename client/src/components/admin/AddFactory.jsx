import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  LuFactory,
  LuNetwork,
  LuPlus,
  LuSearch,
} from "react-icons/lu";
import useFactory from "../../hooks/useFactories";
import {
  alertNotAllowed,
  confirmDelete,
  toastError,
  toastSuccess,
} from "../../utils/dialogs";
import ManageDepartments from "../ManageDepartments";
import PageHeader from "../PageHeader";
import RowActions from "../ui/RowActions";
import SearchInput from "../ui/SearchInput";
import { EmptyState, ErrorState, SkeletonRows } from "../ui/States";
import FactoryDrawer from "./FactoryDrawer";
import FactoryIcon from "./FactoryIcon";

const apiUrl = import.meta.env.VITE_API_URL;

const FactoryRow = ({
  factory,
  canManage,
  isDeleting,
  onDepartments,
  onEdit,
  onDelete,
}) => {
  const { factory_id, factory_code, factory_name } = factory;
  return (
    <tr className={isDeleting ? "opacity-50" : undefined}>
      <td className="px-5 py-2.5">
        <div className="flex items-center gap-3">
          <FactoryIcon factoryId={factory_id} />
          <div className="min-w-0">
            <p className="font-display text-sm font-bold tracking-wide text-gray-900">
              {factory_code}
            </p>
            <p className="text-gray-600 sm:hidden">{factory_name}</p>
          </div>
        </div>
      </td>
      <td className="hidden px-5 py-2.5 text-sm text-gray-700 sm:table-cell">
        {factory_name}
      </td>
      {canManage && (
        <td className="px-5 py-2.5">
          <RowActions
            type="factory"
            name={factory_name}
            disabled={isDeleting}
            onEdit={onEdit}
            onDelete={onDelete}
          >
            <button
              type="button"
              className="btn btn-sm btn-tint"
              aria-label={`Departments of ${factory_name}`}
              disabled={isDeleting}
              onClick={onDepartments}
            >
              <LuNetwork size={15} />
              Departments
            </button>
          </RowActions>
        </td>
      )}
    </tr>
  );
};

const AddFactory = ({ userRole }) => {
  const canManage = userRole === "Admin" || userRole === "SuperAdmin";
  const { factories, loading, error, refresh } = useFactory();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  // { factory } while the form is open. The factory is null for a new one
  const [form, setForm] = useState(null);
  const [departmentsOf, setDepartmentsOf] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const keyword = search.trim().toLowerCase();
  const visibleFactories = useMemo(
    () =>
      factories.filter(
        ({ factory_code, factory_name }) =>
          factory_code.toLowerCase().includes(keyword) ||
          factory_name.toLowerCase().includes(keyword),
      ),
    [factories, keyword],
  );

  // Keep the rows on screen while the list is refreshed after a change
  const isFirstLoad = loading && factories.length === 0;
  const total = `${factories.length} ${
    factories.length === 1 ? "factory" : "factories"
  }`;

  const handleDelete = async ({ factory_id, factory_code, factory_name }) => {
    const isConfirmed = await confirmDelete(
      "Delete this factory?",
      "A factory that still has departments, users or styles can't be deleted. This can't be undone.",
      {
        record: `${factory_code} · ${factory_name}`,
        confirmText: "Delete Factory",
      },
    );
    if (!isConfirmed) return;

    setDeletingId(factory_id);
    try {
      await axios.delete(`${apiUrl}/api/factories/deleteFactory/${factory_id}`, {
        withCredentials: true,
      });
      toastSuccess("Factory deleted", `${factory_code} · ${factory_name}`);
      await refresh();
    } catch (err) {
      const res = err?.response;
      console.error("Factory operation error:", err);
      if (res?.status === 401) {
        await alertNotAllowed();
        navigate("/");
        return;
      }
      toastError(
        "Factory not deleted",
        (res?.status < 500 && res.data?.message) ||
          (res
            ? "The server refused to delete it. Other records may still depend on it."
            : "The server could not be reached. Check your connection."),
      );
    } finally {
      setDeletingId(null);
    }
  };

  const addButton = canManage && (
    <button
      type="button"
      className="btn btn-primary"
      onClick={() => setForm({ factory: null })}
    >
      <LuPlus size={18} />
      Add Factory
    </button>
  );

  return (
    <div className="px-4 py-6 md:px-8">
      <PageHeader
        title="Factories"
        intro={
          canManage
            ? "Manage factories and their departments"
            : "Factories in the group"
        }
      >
        {addButton}
      </PageHeader>

      <div className="card mt-6 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-3">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by code or name"
          />
          {!isFirstLoad && !error && (
            <p aria-live="polite" className="text-gray-600">
              {keyword ? `${visibleFactories.length} of ${total}` : total}
            </p>
          )}
        </div>

        {isFirstLoad && <SkeletonRows label="Loading factories" />}

        {error && !loading && (
          <div className="p-5">
            <ErrorState
              title="Factories could not be loaded"
              text="Check your connection and try again."
              onRetry={refresh}
            />
          </div>
        )}

        {!isFirstLoad && !error && visibleFactories.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="table-head">
                <tr>
                  <th scope="col" className="px-5 py-2.5 text-left sm:w-44">
                    Factory code
                  </th>
                  <th
                    scope="col"
                    className="hidden px-5 py-2.5 text-left sm:table-cell"
                  >
                    Factory name
                  </th>
                  {canManage && (
                    <th scope="col" className="px-5 py-2.5 text-right">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {visibleFactories.map((factory) => (
                  <FactoryRow
                    key={factory.factory_id}
                    factory={factory}
                    canManage={canManage}
                    isDeleting={deletingId === factory.factory_id}
                    onDepartments={() => setDepartmentsOf(factory)}
                    onEdit={() => setForm({ factory })}
                    onDelete={() => handleDelete(factory)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!isFirstLoad && !error && visibleFactories.length === 0 && (
          <div className="p-5">
            {keyword ? (
              <EmptyState
                icon={<LuSearch size={22} />}
                title="No matching factories"
                text={`Nothing matches "${search.trim()}".`}
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setSearch("")}
                >
                  Clear search
                </button>
              </EmptyState>
            ) : (
              <EmptyState
                icon={<LuFactory size={22} />}
                title="No factories yet"
                text={
                  canManage
                    ? "Add the first factory to get started."
                    : "An administrator has not added any factories."
                }
              >
                {addButton}
              </EmptyState>
            )}
          </div>
        )}
      </div>

      {form && (
        <FactoryDrawer
          factory={form.factory}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null);
            refresh();
          }}
        />
      )}
      {departmentsOf && (
        <ManageDepartments
          factory={departmentsOf}
          onClose={() => setDepartmentsOf(null)}
        />
      )}
    </div>
  );
};

export default AddFactory;
