import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { LuPlus, LuSearch, LuUsers } from "react-icons/lu";
import useCustomer from "../../hooks/useCustomer";
import {
  alertNotAllowed,
  confirmDelete,
  toastError,
  toastSuccess,
} from "../../utils/dialogs";
import { formatDate } from "../../utils/format";
import PageHeader from "../PageHeader";
import InitialsAvatar from "../ui/InitialsAvatar";
import RowActions from "../ui/RowActions";
import SearchInput from "../ui/SearchInput";
import { EmptyState, ErrorState, SkeletonRows } from "../ui/States";
import CustomerDrawer from "./CustomerDrawer";

const apiUrl = import.meta.env.VITE_API_URL;

const CustomerRow = ({ customer, canManage, isDeleting, onEdit, onDelete }) => {
  const { customer_id, customer_name, type, createdAt } = customer;
  const typeName = type?.customer_type || "N/A";
  return (
    <tr className={isDeleting ? "opacity-50" : undefined}>
      <td className="px-5 py-2.5">
        <div className="flex items-center gap-3">
          <InitialsAvatar id={customer_id} name={customer_name} />
          <div className="min-w-0">
            <p className="break-words text-sm font-semibold text-gray-900">
              {customer_name}
            </p>
            <p className="text-gray-600 sm:hidden">{typeName}</p>
          </div>
        </div>
      </td>
      <td className="hidden whitespace-nowrap px-5 py-2.5 text-sm text-gray-700 sm:table-cell">
        {typeName}
      </td>
      <td className="hidden px-5 py-2.5 text-sm tabular-nums text-gray-700 md:table-cell">
        {customer_id}
      </td>
      <td className="hidden whitespace-nowrap px-5 py-2.5 text-sm tabular-nums text-gray-700 md:table-cell">
        {formatDate(createdAt)}
      </td>
      {canManage && (
        <td className="px-5 py-2.5">
          <RowActions
            type="customer"
            name={customer_name}
            disabled={isDeleting}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </td>
      )}
    </tr>
  );
};

const AddCustomer = ({ userRole }) => {
  const canManage = userRole === "Admin" || userRole === "SuperAdmin";
  const { customerList, loading, error, refresh } = useCustomer();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  // { customer } while the form is open. The customer is null for a new one
  const [form, setForm] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const customers = useMemo(() => customerList ?? [], [customerList]);
  const keyword = search.trim().toLowerCase();
  const visibleCustomers = useMemo(
    () =>
      customers.filter(
        ({ customer_id, customer_name, type }) =>
          customer_name.toLowerCase().includes(keyword) ||
          type?.customer_type?.toLowerCase().includes(keyword) ||
          customer_id.toString().includes(keyword),
      ),
    [customers, keyword],
  );

  // Keep the rows on screen while the list is refreshed after a change
  const isFirstLoad = loading && !customerList;
  const isReady = !isFirstLoad && !error;
  const total = `${customers.length} ${
    customers.length === 1 ? "customer" : "customers"
  }`;

  const handleDelete = async ({ customer_id, customer_name, type }) => {
    const isConfirmed = await confirmDelete(
      "Delete this customer?",
      "A customer that still has seasons or styles can't be deleted. This can't be undone.",
      {
        record: type ? `${customer_name} · ${type.customer_type}` : customer_name,
        confirmText: "Delete Customer",
      },
    );
    if (!isConfirmed) return;

    setDeletingId(customer_id);
    try {
      await axios.delete(
        `${apiUrl}/api/customers/deleteCustomer/${customer_id}`,
        { withCredentials: true },
      );
      toastSuccess("Customer deleted", customer_name);
      await refresh();
    } catch (err) {
      const res = err.response;
      console.error("Customer operation error:", err);
      if (res?.status === 401) {
        await alertNotAllowed();
        navigate("/");
        return;
      }
      toastError(
        "Customer not deleted",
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
      onClick={() => setForm({ customer: null })}
    >
      <LuPlus size={18} />
      Add Customer
    </button>
  );

  return (
    <div className="px-4 py-6 md:px-8">
      <PageHeader
        title="Customers"
        intro={
          canManage ? "Manage customer records" : "Customers and their types"
        }
      >
        {addButton}
      </PageHeader>

      <div className="card mt-6 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-3">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search name, type or ID"
          />
          {isReady && (
            <p aria-live="polite" className="text-gray-600">
              {keyword ? `${visibleCustomers.length} of ${total}` : total}
            </p>
          )}
        </div>

        {isFirstLoad && <SkeletonRows label="Loading customers" />}

        {error && !loading && (
          <div className="p-5">
            <ErrorState
              title="Customers could not be loaded"
              text="Check your connection and try again."
              onRetry={refresh}
            />
          </div>
        )}

        {isReady && visibleCustomers.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="table-head">
                <tr>
                  <th scope="col" className="px-5 py-2.5 text-left">
                    Customer name
                  </th>
                  <th
                    scope="col"
                    className="hidden whitespace-nowrap px-5 py-2.5 text-left sm:table-cell"
                  >
                    Customer type
                  </th>
                  <th
                    scope="col"
                    className="hidden px-5 py-2.5 text-left md:table-cell"
                  >
                    ID
                  </th>
                  <th
                    scope="col"
                    className="hidden px-5 py-2.5 text-left md:table-cell"
                  >
                    Added
                  </th>
                  {canManage && (
                    <th scope="col" className="px-5 py-2.5 text-right">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {visibleCustomers.map((customer) => (
                  <CustomerRow
                    key={customer.customer_id}
                    customer={customer}
                    canManage={canManage}
                    isDeleting={deletingId === customer.customer_id}
                    onEdit={() => setForm({ customer })}
                    onDelete={() => handleDelete(customer)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}

        {isReady && visibleCustomers.length === 0 && (
          <div className="p-5">
            {keyword ? (
              <EmptyState
                icon={<LuSearch size={22} />}
                title="No matching customers"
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
                icon={<LuUsers size={22} />}
                title="No customers yet"
                text={
                  canManage
                    ? "Add the first customer to get started."
                    : "An administrator has not added any customers."
                }
              >
                {addButton}
              </EmptyState>
            )}
          </div>
        )}
      </div>

      {form && (
        <CustomerDrawer
          customer={form.customer}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null);
            refresh();
          }}
        />
      )}
    </div>
  );
};

export default AddCustomer;
