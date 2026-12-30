import { useMemo, useState } from "react";
import axios from "axios";
import {
  LuBell,
  LuChevronRight,
  LuCircleAlert,
  LuCircleCheck,
  LuInfo,
  LuTriangleAlert,
} from "react-icons/lu";
import PageHeader from "../components/PageHeader";
import ErrorNote from "../components/ui/ErrorNote";
import { EmptyState, ErrorState, SkeletonRows } from "../components/ui/States";
import useNotifications from "../hooks/useNotifications";
import { describeError } from "../utils/apiError";
import { formatDate } from "../utils/notificationTypes";

const apiUrl = import.meta.env.VITE_API_URL;

const TYPES = {
  ALERT: { icon: LuCircleAlert, className: "bg-red-50 text-red-700" },
  WARNING: { icon: LuTriangleAlert, className: "bg-amber-50 text-amber-700" },
  SYSTEM: { icon: LuInfo, className: "bg-gray-100 text-gray-700" },
};
const INFO = { icon: LuInfo, className: "bg-blue-50 text-blue-700" };

const FIELDS = [
  ["Sub-operation", "sub_operation_name"],
  ["Machine type", "machine_type"],
  ["Needle count", "needle_count"],
  ["SMV", "smv"],
  ["SPI", "spi"],
];

const show = (value) => (value || value === 0 ? String(value) : "N/A");

const Changes = ({ details }) => {
  const { oldData, newData } = details;
  if (!newData && !oldData) {
    return (
      <p className="text-gray-600">
        The operation this was about no longer exists.
      </p>
    );
  }
  return (
    <>
      <p className="text-gray-700 [overflow-wrap:anywhere]">
        Style {show(newData?.mainOperation?.style?.style_no)} ·{" "}
        {show(newData?.mainOperation?.operation_name)}
      </p>
      <div className="mt-3 overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full">
          <thead className="table-head">
            <tr className="text-left">
              <th scope="col" className="px-4 py-2">Field</th>
              <th scope="col" className="px-4 py-2">Before</th>
              <th scope="col" className="px-4 py-2">Now</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {FIELDS.map(([label, key]) => {
              const before = show(oldData?.[key]);
              const now = show(newData?.[key]);
              const isChanged = Boolean(oldData && newData) && before !== now;
              return (
                <tr key={key}>
                  <th
                    scope="row"
                    className="px-4 py-2 text-left font-normal text-gray-600"
                  >
                    {label}
                  </th>
                  <td className="px-4 py-2 text-gray-700">{before}</td>
                  <td
                    className={`px-4 py-2 ${
                      isChanged ? "font-semibold text-blue-700" : "text-gray-900"
                    }`}
                  >
                    {now}
                    {isChanged && (
                      <span className="ml-2 text-xs font-medium">Changed</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
};

// Opening a notification marks it as read on the server
const NotificationRow = ({ notification, onRead }) => {
  const { id, title, message, type, createdAt, link, isRead } = notification;
  const [isOpen, setIsOpen] = useState(false);
  const [details, setDetails] = useState(null);
  const [error, setError] = useState(null);
  const look = TYPES[type] ?? INFO;

  const load = async () => {
    setError(null);
    try {
      const { data } = await axios.get(
        `${apiUrl}/api/user/get_notification/${id}`,
        { withCredentials: true },
      );
      setDetails(data);
      onRead();
    } catch (reason) {
      console.error("Error fetching notification details:", reason);
      setError(describeError(reason, "The details could not be loaded."));
    }
  };

  return (
    <li>
      <button
        type="button"
        aria-expanded={isOpen}
        className="flex w-full items-start gap-3 px-5 py-4 text-left transition-colors duration-150 hover:bg-gray-50 focus-visible:ring-inset focus-visible:ring-offset-0"
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen && !details) load();
        }}
      >
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${look.className}`}
        >
          <look.icon size={18} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline gap-x-3">
            <span
              className={`text-sm text-gray-900 [overflow-wrap:anywhere] ${
                isRead ? "font-medium" : "font-semibold"
              }`}
            >
              {title}
            </span>
            {!isRead && (
              <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                New
              </span>
            )}
          </span>
          <span className="mt-0.5 block text-gray-600 [overflow-wrap:anywhere]">
            {message}
          </span>
        </span>
        <span className="shrink-0 pt-0.5 text-xs text-gray-600">
          {createdAt ? formatDate(createdAt) : ""}
        </span>
        <LuChevronRight
          size={16}
          className={`mt-0.5 shrink-0 text-gray-600 transition-transform duration-150 ${isOpen ? "rotate-90" : ""}`}
        />
      </button>
      {isOpen && (
        <div className="border-t border-gray-200 bg-gray-50 px-5 py-4 md:pl-[4.25rem]">
          {error ? (
            <div className="space-y-3">
              <ErrorNote>{error}</ErrorNote>
              <button type="button" className="btn btn-secondary" onClick={load}>
                Try again
              </button>
            </div>
          ) : details ? (
            <Changes details={details} />
          ) : (
            <div role="status" aria-label="Loading" className="skeleton h-24" />
          )}
          {link && (
            <a
              href={link}
              className="mt-3 inline-block font-semibold text-blue-700 hover:underline"
            >
              View related item
            </a>
          )}
        </div>
      )}
    </li>
  );
};

const NotificationPage = () => {
  const { notificationsList, isLoading, error, refresh } = useNotifications();
  const [tab, setTab] = useState("unread");
  const [isOldestFirst, setIsOldestFirst] = useState(false);
  // Read since the list was loaded. They stay in the tab until it is changed
  const [readIds, setReadIds] = useState([]);
  const [keptIds, setKeptIds] = useState([]);

  const items = useMemo(
    () =>
      notificationsList
        .map((item) => ({
          ...item,
          isRead: item.isRead || readIds.includes(item.id),
        }))
        .sort(
          (a, b) =>
            (new Date(b.createdAt) - new Date(a.createdAt)) *
            (isOldestFirst ? -1 : 1),
        ),
    [notificationsList, readIds, isOldestFirst],
  );
  const unread = items.filter(({ isRead }) => !isRead);
  const tabs = [
    { id: "unread", label: "Unread", count: unread.length },
    { id: "read", label: "Read", count: items.length - unread.length },
  ];
  const visible = items.filter(({ id, isRead }) =>
    tab === "read" ? isRead : !isRead || keptIds.includes(id),
  );

  return (
    <div className="px-4 py-6 md:px-8">
      <PageHeader
        title="Notifications"
        intro="Changes to operations that concern you"
      />
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="tabs" role="group" aria-label="Which notifications">
          {tabs.map(({ id, label, count }) => (
            <button
              key={id}
              type="button"
              aria-pressed={tab === id}
              className={`tab ${tab === id ? "tab-active bg-white shadow-card" : ""}`}
              onClick={() => {
                setTab(id);
                setKeptIds([]);
              }}
            >
              {label}
              {!isLoading && !error && ` (${count})`}
            </button>
          ))}
        </div>
        <select
          aria-label="Sort"
          className="form-input !w-auto"
          value={isOldestFirst ? "oldest" : "newest"}
          onChange={(event) => setIsOldestFirst(event.target.value === "oldest")}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      <div className="mt-4">
        {isLoading ? (
          <div className="card overflow-hidden">
            <SkeletonRows label="Loading notifications" />
          </div>
        ) : error ? (
          <ErrorState
            title="Notifications could not be loaded"
            text={describeError(error, "Please try again.")}
            onRetry={refresh}
          />
        ) : visible.length ? (
          <ul className="card divide-y divide-gray-200 overflow-hidden">
            {visible.map((notification) => (
              <NotificationRow
                key={notification.id}
                notification={notification}
                onRead={() => {
                  setReadIds((ids) => [...ids, notification.id]);
                  setKeptIds((ids) => [...ids, notification.id]);
                }}
              />
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={
              tab === "unread" ? <LuCircleCheck size={22} /> : <LuBell size={22} />
            }
            title={
              tab === "unread" ? "No new notifications" : "Nothing read yet"
            }
            text={
              tab === "unread"
                ? "You have read everything."
                : "Notifications move here after you open them."
            }
          />
        )}
      </div>
    </div>
  );
};

export default NotificationPage;
