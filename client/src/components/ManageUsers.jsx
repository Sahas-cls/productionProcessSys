import { useMemo, useState } from "react";
import axios from "axios";
import {
  LuBan,
  LuCircleCheck,
  LuKeyRound,
  LuRefreshCw,
  LuSearch,
  LuTrash2,
  LuUserCog,
  LuUsers,
} from "react-icons/lu";
import { useListFilters } from "../hooks/useListFilters";
import useUsers from "../hooks/useUsers";
import { describeError } from "../utils/apiError";
import { confirmDelete, toastError, toastSuccess } from "../utils/dialogs";
import { ChangeRoleDrawer, ResetPasswordDrawer } from "./admin/UserDrawers";
import PageHeader from "./PageHeader";
import ActionMenu from "./ui/ActionMenu";
import FilterSelect from "./ui/FilterSelect";
import InitialsAvatar from "./ui/InitialsAvatar";
import Pagination from "./ui/Pagination";
import SearchInput from "./ui/SearchInput";
import { EmptyState, ErrorState, SkeletonRows } from "./ui/States";

const usersUrl = `${import.meta.env.VITE_API_URL}/api/user`;
const config = { withCredentials: true };
const PAGE_SIZE = 25;
const FILTERS = { search: "", role: "", status: "", factory: "" };
const SETTINGS = { page: "1" };

const getRole = (user) => user.category?.category_name ?? "";

// The server applies the same rules
const getPermissions = (currentUser, user) => {
  const isSelf = user.user_id === currentUser.userId;
  const isSuperAdmin = currentUser.userRole === "SuperAdmin";
  const role = getRole(user);
  return {
    isSelf,
    canReset: role === "User" || (role === "Admin" && isSuperAdmin),
    canManage: !isSelf && (role !== "SuperAdmin" || isSuperAdmin),
  };
};

const STATUS_STYLES = {
  active: "bg-green-50 text-green-700",
  blocked: "bg-red-50 text-red-700",
};

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
      STATUS_STYLES[status?.toLowerCase()] ?? "bg-gray-100 text-gray-700"
    }`}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-current" />
    {status || "N/A"}
  </span>
);

const RoleBadge = ({ role }) => (
  <span
    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
      role.toLowerCase().includes("admin")
        ? "bg-blue-50 text-blue-700"
        : "bg-gray-100 text-gray-700"
    }`}
  >
    {role === "SuperAdmin" ? "Super Admin" : role || "N/A"}
  </span>
);

// Choices of a filter, taken from the users themselves
const getChoices = (users, getChoice) =>
  [
    ...new Map(
      users
        .map(getChoice)
        .filter(([id]) => id)
        .map(([id, name]) => [String(id), { id: String(id), name }]),
    ).values(),
  ].sort((a, b) => a.name.localeCompare(b.name));

const UserRow = ({ user, currentUser, isBusy, onReset, onRole, onStatus, onDelete }) => {
  const { isSelf, canReset, canManage } = getPermissions(currentUser, user);
  const isActive = user.status === "Active";
  const items = [
    canReset && {
      label: "Reset password",
      icon: <LuKeyRound size={16} />,
      onSelect: onReset,
    },
    canManage && {
      label: "Change role",
      icon: <LuUserCog size={16} />,
      onSelect: onRole,
    },
    canManage && {
      label: isActive ? "Block" : "Unblock",
      icon: isActive ? <LuBan size={16} /> : <LuCircleCheck size={16} />,
      onSelect: onStatus,
    },
    canManage && {
      label: "Delete",
      icon: <LuTrash2 size={16} />,
      danger: true,
      onSelect: onDelete,
    },
  ].filter(Boolean);

  return (
    <tr className={isBusy ? "pointer-events-none opacity-50" : undefined}>
      <td className="px-5 py-2.5">
        <div className="flex items-center gap-3">
          <InitialsAvatar id={user.user_id} name={user.user_name || "?"} />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 [overflow-wrap:anywhere]">
              {user.user_name || "N/A"}
              {isSelf && (
                <span className="ml-2 font-normal text-gray-600">(you)</span>
              )}
            </p>
            <p className="text-gray-600 [overflow-wrap:anywhere]">
              {user.user_email || "N/A"}
            </p>
          </div>
        </div>
      </td>
      <td className="whitespace-nowrap px-5 py-2.5">
        <RoleBadge role={getRole(user)} />
      </td>
      <td className="hidden px-5 py-2.5 text-gray-700 md:table-cell">
        {user.factory?.factory_name ?? "N/A"}
        {user.factory && (
          <span className="block text-gray-600">{user.factory.factory_code}</span>
        )}
      </td>
      <td className="hidden px-5 py-2.5 text-gray-700 lg:table-cell">
        {user.department?.department_name ?? "N/A"}
      </td>
      <td className="whitespace-nowrap px-5 py-2.5">
        <StatusBadge status={user.status} />
      </td>
      <td className="px-5 py-2.5">
        <div className="flex justify-end">
          {items.length > 0 ? (
            <ActionMenu label={`Actions for ${user.user_name}`} items={items} />
          ) : (
            <span className="text-gray-600">
              {isSelf ? "Your account" : "Super Admins only"}
            </span>
          )}
        </div>
      </td>
    </tr>
  );
};

const ManageUsers = ({ currentUser }) => {
  const { usersList, usersLoading, userError, refreshUsers } = useUsers();
  const { state, hasFilters, setFilters, clearFilters, setPage } =
    useListFilters(FILTERS, SETTINGS);
  // { type: "password" | "role", user }
  const [drawer, setDrawer] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const choices = useMemo(
    () => ({
      roles: getChoices(usersList, (user) => [getRole(user), getRole(user)]),
      statuses: getChoices(usersList, ({ status }) => [status, status]),
      factories: getChoices(usersList, ({ factory }) => [
        factory?.factory_id,
        factory?.factory_name,
      ]),
    }),
    [usersList],
  );

  const visible = useMemo(() => {
    const words = state.search.toLowerCase().split(/\s+/).filter(Boolean);
    return usersList.filter((user) => {
      if (state.role && getRole(user) !== state.role) return false;
      if (state.status && user.status !== state.status) return false;
      if (state.factory && String(user.factory?.factory_id) !== state.factory) {
        return false;
      }
      const text = [
        user.user_name,
        user.user_email,
        user.department?.department_name,
        user.factory?.factory_code,
        user.factory?.factory_name,
        getRole(user),
      ]
        .join(" ")
        .toLowerCase();
      return words.every((word) => text.includes(word));
    });
  }, [usersList, state]);

  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number(state.page) || 1), pageCount);
  const isFirstLoad = usersLoading && !usersList.length;
  const isReady = !isFirstLoad && !userError;
  const total = `${usersList.length} ${usersList.length === 1 ? "user" : "users"}`;

  const change = async (user, request, success, failure) => {
    setBusyId(user.user_id);
    try {
      const { data } = await request();
      toastSuccess(success, data.message);
      await refreshUsers();
    } catch (error) {
      console.error("User was not changed:", error);
      toastError(failure, describeError(error, "Please try again."));
    } finally {
      setBusyId(null);
    }
  };

  const handleStatus = async (user) => {
    const isActive = user.status === "Active";
    if (
      isActive &&
      !(await confirmDelete(
        "Block this user?",
        "They can't log in until someone unblocks them.",
        { record: user.user_name, confirmText: "Block user" },
      ))
    ) {
      return;
    }
    await change(
      user,
      () => axios.put(`${usersUrl}/blockUser/${user.user_id}`, {}, config),
      isActive ? "User blocked" : "User unblocked",
      isActive ? "User not blocked" : "User not unblocked",
    );
  };

  const handleDelete = async (user) => {
    const isConfirmed = await confirmDelete(
      "Delete this user?",
      "The account is removed for good. To only stop them from logging in, block them instead.",
      { record: user.user_name, confirmText: "Delete user" },
    );
    if (!isConfirmed) return;
    await change(
      user,
      () => axios.delete(`${usersUrl}/deleteUser/${user.user_id}`, config),
      "User deleted",
      "User not deleted",
    );
  };

  const closeDrawer = () => setDrawer(null);
  const finishDrawer = () => {
    closeDrawer();
    refreshUsers();
  };

  return (
    <div className="px-4 py-6 md:px-8">
      <PageHeader title="Users" intro="Manage accounts, roles and access">
        <button
          type="button"
          className="btn btn-secondary"
          disabled={usersLoading}
          onClick={refreshUsers}
        >
          <LuRefreshCw size={16} className={usersLoading ? "animate-spin" : ""} />
          Refresh
        </button>
      </PageHeader>

      <div className="card mt-6">
        <div className="flex flex-wrap items-center gap-3 border-b border-gray-200 px-5 py-3">
          <SearchInput
            value={state.search}
            onChange={(search) => setFilters({ search })}
            placeholder="Search users"
          />
          <FilterSelect
            label="Role"
            all="All roles"
            className=""
            value={state.role}
            options={choices.roles}
            onChange={(role) => setFilters({ role })}
          />
          <FilterSelect
            label="Status"
            all="All statuses"
            className=""
            value={state.status}
            options={choices.statuses}
            onChange={(status) => setFilters({ status })}
          />
          <FilterSelect
            label="Factory"
            all="All factories"
            value={state.factory}
            options={choices.factories}
            onChange={(factory) => setFilters({ factory })}
          />
          {isReady && (
            <p aria-live="polite" className="ml-auto text-gray-600">
              {hasFilters ? `${visible.length} of ${total}` : total}
            </p>
          )}
        </div>

        {isFirstLoad && <SkeletonRows label="Loading users" />}

        {userError && !usersLoading && (
          <div className="p-5">
            <ErrorState
              title="Users could not be loaded"
              text={describeError(userError, "Please try again.")}
              onRetry={refreshUsers}
            />
          </div>
        )}

        {isReady && visible.length > 0 && (
          // No scroll box on a wide screen, so the menu of the last row fits
          <div className="overflow-x-auto pb-1 lg:overflow-visible">
            <table className="w-full">
              <thead className="table-head">
                <tr className="text-left">
                  <th scope="col" className="w-1/3 px-5 py-2.5">User</th>
                  <th scope="col" className="px-5 py-2.5">Role</th>
                  <th scope="col" className="hidden px-5 py-2.5 md:table-cell">
                    Factory
                  </th>
                  <th scope="col" className="hidden px-5 py-2.5 lg:table-cell">
                    Department
                  </th>
                  <th scope="col" className="px-5 py-2.5">Status</th>
                  <th scope="col" className="px-5 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {visible
                  .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
                  .map((user) => (
                    <UserRow
                      key={user.user_id}
                      user={user}
                      currentUser={currentUser}
                      isBusy={busyId === user.user_id}
                      onReset={() => setDrawer({ type: "password", user })}
                      onRole={() => setDrawer({ type: "role", user })}
                      onStatus={() => handleStatus(user)}
                      onDelete={() => handleDelete(user)}
                    />
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {isReady && visible.length === 0 && (
          <div className="p-5">
            {hasFilters ? (
              <EmptyState
                icon={<LuSearch size={22} />}
                title="No matching users"
                text="No user matches your search and filters."
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={clearFilters}
                >
                  Clear all
                </button>
              </EmptyState>
            ) : (
              <EmptyState
                icon={<LuUsers size={22} />}
                title="No users yet"
                text="People appear here after they register."
              />
            )}
          </div>
        )}
      </div>
      <Pagination page={page} pageCount={pageCount} onChange={setPage} />

      {drawer?.type === "password" && (
        <ResetPasswordDrawer
          user={drawer.user}
          onDone={finishDrawer}
          onClose={closeDrawer}
        />
      )}
      {drawer?.type === "role" && (
        <ChangeRoleDrawer
          user={drawer.user}
          canAssign={({ category_name }) =>
            category_name !== "SuperAdmin" ||
            currentUser.userRole === "SuperAdmin"
          }
          onDone={finishDrawer}
          onClose={closeDrawer}
        />
      )}
    </div>
  );
};

export default ManageUsers;
