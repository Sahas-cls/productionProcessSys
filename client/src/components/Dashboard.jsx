import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  LuArrowRight,
  LuChartColumn,
  LuCirclePlus,
  LuFactory,
  LuLayoutGrid,
  LuLightbulb,
  LuPaperclip,
  LuRefreshCw,
  LuRotateCw,
  LuShirt,
  LuTable2,
  LuUsers,
  LuWrench,
} from "react-icons/lu";
import { GiSewingMachine } from "react-icons/gi";
import { useServerData } from "../hooks/useServerData";
import useStyles from "../hooks/useStyles";
import { formatDate } from "../utils/format";
import PageHeader from "./PageHeader";
import SearchSelect from "./ui/SearchSelect";

const formatCount = (value) => Number(value).toLocaleString("en-US");

// Says that a number is not known, so it is not mistaken for zero
const Unavailable = ({ onRetry }) => (
  <p role="alert" className="flex flex-wrap items-center gap-2 text-gray-600">
    Could not be loaded
    <button
      type="button"
      className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
      onClick={onRetry}
    >
      <LuRotateCw size={13} />
      Try again
    </button>
  </p>
);

const Stat = ({ icon, label, hint, to, source, value }) => (
  <div
    className="card relative overflow-hidden bg-gradient-to-br from-accent-100/80 to-surface/60 p-4 transition duration-150 focus-within:border-accent-400 hover:-translate-y-0.5 hover:border-accent-400 hover:shadow-raised"
  >
    <div className="flex items-center justify-between gap-2">
      <Link
        to={to}
        className="text-sm font-semibold text-gray-700 after:absolute after:inset-0 after:rounded-xl"
      >
        {label}
      </Link>
      <span className="accent-tile h-10 w-10 rounded-xl text-xl">
        {icon}
      </span>
    </div>
    {source.status === "loading" ? (
      <div role="status" aria-label="Loading" className="skeleton mt-2 h-9 w-20" />
    ) : source.status === "error" ? (
      <div className="relative z-10 mt-2">
        <Unavailable onRetry={source.refresh} />
      </div>
    ) : (
      <p className="stat-value mt-1 tabular-nums !text-accent-800">{formatCount(value ?? 0)}</p>
    )}
    <p className="mt-0.5 text-xs text-gray-600">{hint}</p>
  </div>
);

const Tile = ({ title, text, action, className = "", children }) => (
  <section className={`card flex flex-col p-5 ${className}`}>
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="section-title">{title}</h2>
        {text && <p className="mt-0.5 text-gray-600">{text}</p>}
      </div>
      {action}
    </div>
    {children}
  </section>
);

const VISIBLE_ROWS = 8;

// Bars of one measure, longest first. Every bar shows its number, so nothing
// depends on hovering. rows: [{ label, value, to, isRest }]
const BarList = ({ source, rows, noun, empty }) => {
  const [showsAll, setShowsAll] = useState(false);
  if (source.status === "loading") {
    return <div role="status" aria-label="Loading" className="skeleton h-64" />;
  }
  if (source.status === "error") return <Unavailable onRetry={source.refresh} />;
  if (!rows.length) return <p className="text-gray-600">{empty}</p>;

  const max = Math.max(...rows.map(({ value }) => value), 1);
  const hidden = rows.length - VISIBLE_ROWS;
  return (
    <>
      <ul className="space-y-1">
        {(showsAll ? rows : rows.slice(0, VISIBLE_ROWS)).map(
          ({ key, label, value, to, isRest }) => {
            const content = (
              <>
                <span className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 truncate font-medium text-gray-800" title={label}>
                    {label}
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums text-gray-900">
                    {formatCount(value)}
                    <span className="sr-only"> {noun}</span>
                  </span>
                </span>
                <span className="mt-1 block h-2.5 rounded-r bg-accent-50">
                  <span
                    className={`block h-full rounded-r ${isRest ? "bg-gray-400" : "bg-gradient-to-r from-accent-solid to-accent-end"}`}
                    style={{ width: `${(value / max) * 100}%` }}
                  />
                </span>
              </>
            );
            const className = "-mx-2 block rounded-md px-2 py-1.5";
            return (
              <li key={key ?? label}>
                {to ? (
                  <Link
                    to={to}
                    className={`${className} transition-colors duration-150 hover:bg-gray-100`}
                  >
                    {content}
                  </Link>
                ) : (
                  <div className={className}>{content}</div>
                )}
              </li>
            );
          },
        )}
      </ul>
      {hidden > 0 && (
        <button
          type="button"
          className="mt-3 self-start font-semibold text-blue-700 hover:underline"
          onClick={() => setShowsAll(!showsAll)}
        >
          {showsAll ? "Show fewer" : `Show ${hidden} more`}
        </button>
      )}
    </>
  );
};

const RecentStyles = ({ source }) => {
  if (source.status === "loading") {
    return <div role="status" aria-label="Loading" className="skeleton h-64" />;
  }
  if (source.status === "error") return <Unavailable onRetry={source.refresh} />;
  const styles = source.data.data?.recentStyles ?? [];
  if (!styles.length) return <p className="text-gray-600">No styles yet</p>;
  return (
    <ul className="-mx-5 -mb-5 divide-y divide-gray-200 border-t border-gray-200">
      {styles.map((style) => (
        <li key={style.style_id}>
          <Link
            to={`/bulletin/${style.style_id}`}
            className="group flex items-center gap-4 px-5 py-3 transition-colors duration-150 last:rounded-b-xl hover:bg-gray-50"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-gray-900 [overflow-wrap:anywhere]">
                {style.style_no}
              </span>
              <span className="block truncate text-gray-600">
                {style.style_name}
              </span>
            </span>
            <span className="hidden w-48 shrink-0 text-gray-700 sm:block">
              <span className="block truncate">{style.customer_name}</span>
              <span className="block truncate text-gray-600">
                {style.factory_name}
              </span>
            </span>
            <span className="w-24 shrink-0 text-right tabular-nums text-gray-600">
              {formatDate(style.created_at)}
            </span>
            <LuArrowRight
              size={16}
              className="shrink-0 text-gray-400 group-hover:text-blue-700"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
};

const SHORTCUTS = [
  { label: "Operation bulletins", to: "/bulletin/list-view", icon: LuTable2 },
  { label: "Layouts", to: "/Layout", icon: LuLayoutGrid },
  { label: "Attachments", to: "/innovations/attachments", icon: LuPaperclip },
  { label: "Jig operations", to: "/innovations/jig-operations", icon: LuWrench },
  { label: "Reports", to: "/reports", icon: LuChartColumn },
];
const ADMIN_SHORTCUTS = [
  { label: "Add operations", to: "/operation-bulletin/add", icon: LuCirclePlus },
];

const CONTENT = [
  ["Main operations", "mainOp"],
  ["Sub-operations", "subOp"],
  ["Videos", "videos"],
  ["Images", "images"],
  ["Tech packs", "techPacks"],
  ["Folders", "folders"],
];

// Totals of all operations, or of one style
const OperationContent = ({ className }) => {
  const { stylesList } = useStyles();
  const [styleNo, setStyleNo] = useState("");
  const source = useServerData(
    `/api/dashboard/countSub${styleNo ? `/${encodeURIComponent(styleNo)}` : ""}`,
  );
  const options = useMemo(
    () =>
      stylesList?.map(({ style_no, style_name }) => ({
        id: style_no,
        label: style_no,
        hint: style_name,
      })),
    [stylesList],
  );
  return (
    <Tile
      className={className}
      title="Operations and files"
      text={styleNo ? `Of style ${styleNo}` : "Of all styles"}
      action={
        <div className="w-full sm:w-64">
          <SearchSelect
            aria-label="Show one style"
            placeholder="All styles"
            value={styleNo}
            options={options}
            onChange={setStyleNo}
          />
        </div>
      }
    >
      {source.status === "error" ? (
        <Unavailable onRetry={source.refresh} />
      ) : (
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {CONTENT.map(([label, key]) => (
            <div
              key={key}
              className="rounded-lg border border-accent-200/60 bg-accent-50/70 px-4 py-3"
            >
              <dt className="font-medium text-accent-800">{label}</dt>
              <dd className="mt-1 font-display text-2xl font-bold tabular-nums tracking-tight text-accent-800">
                {source.status === "loading" ? (
                  <span className="skeleton block h-8 w-16" />
                ) : (
                  formatCount(source.data[key] ?? 0)
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </Tile>
  );
};

const byValue = (a, b) => b.value - a.value;

const getSeasonRows = ({ data }) =>
  (data?.data?.seasonWiseData ?? [])
    .map(({ season_name, total_styles }) => ({
      label: season_name,
      value: total_styles,
      // The style list uses the same key for its season filter
      to: `/style?${new URLSearchParams({ season: (season_name ?? "").trim().toLowerCase() })}`,
    }))
    .sort(byValue);

const getCustomerRows = ({ data }) =>
  (data?.data ?? [])
    .map(({ customer_id, customer_name, total_styles }) => ({
      key: customer_id,
      label: customer_name,
      value: total_styles,
      to: `/style?customer=${customer_id}`,
    }))
    .sort(byValue);

// The server puts types with only a few machines together
const getMachineRows = ({ data }) =>
  (data?.data?.byType ?? [])
    .map((type) => ({
      label: type.is_other
        ? `Other (${type.minor_categories_count} types)`
        : type.machine_type,
      value: Number(type.count),
      to: type.is_other
        ? undefined
        : `/machine?${new URLSearchParams({ type: type.machine_type })}`,
      isRest: Boolean(type.is_other),
    }))
    .sort((a, b) => a.isRest - b.isRest || byValue(a, b));

const Dashboard = ({ userRole }) => {
  const canAdd = ["Admin", "SuperAdmin"].includes(userRole);
  const totals = useServerData("/api/dashboard/countBase");
  const insights = useServerData("/api/dashboard/production-insights");
  const factories = useServerData("/api/factories/getFactories");
  const attachments = useServerData("/api/attachment-folder/get-folders");
  const jigs = useServerData("/api/jig-folders/get-folders");
  const recent = useServerData("/api/dashboard/recent-activity?limit=6");
  const seasons = useServerData("/api/dashboard/season-wise-styles");
  const customers = useServerData("/api/dashboard/customer-season-distribution");
  const machines = useServerData("/api/dashboard/machine-breakdown");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);

  const refreshInnovations = () =>
    Promise.all([attachments.refresh(), jigs.refresh()]);
  const innovations = {
    status:
      [attachments, jigs].find(({ status }) => status !== "ready")?.status ??
      "ready",
    refresh: refreshInnovations,
  };

  const refreshAll = async () => {
    setIsRefreshing(true);
    setRefreshCount((count) => count + 1);
    await Promise.all([
      refreshInnovations(),
      ...[totals, insights, factories, recent, seasons, customers, machines].map(
        (source) => source.refresh(),
      ),
    ]);
    setIsRefreshing(false);
  };

  return (
    <div className="px-4 py-6 md:px-8">
      <PageHeader
        title="Dashboard"
        intro="Styles, operations and innovations of the group"
      >
        <button
          type="button"
          className="btn btn-secondary"
          disabled={isRefreshing}
          onClick={refreshAll}
        >
          <LuRefreshCw size={16} className={isRefreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </PageHeader>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <Stat
          icon={<LuShirt />}
          label="Styles"
          hint="In the style library"
          to="/style"
          source={totals}
          value={totals.data?.styles}
        />
        <Stat
          icon={<LuTable2 />}
          label="Bulletins"
          hint="Styles with operations"
          to="/bulletin/list-view"
          source={insights}
          value={insights.data?.data?.stylesWithOperations}
        />
        <Stat
          icon={<LuLightbulb />}
          label="Innovations"
          hint="Attachment and jig folders"
          to="/innovations/attachments"
          source={innovations}
          value={
            (attachments.data?.data?.length ?? 0) + (jigs.data?.data?.length ?? 0)
          }
        />
        <Stat
          icon={<LuFactory />}
          label="Factories"
          hint="Factory records"
          to="/factory"
          source={factories}
          value={factories.data?.data?.length}
        />
        <Stat
          icon={<LuUsers />}
          label="Customers"
          hint="Customer records"
          to="/customer"
          source={totals}
          value={totals.data?.customerCount}
        />
        <Stat
          icon={<GiSewingMachine />}
          label="Machines"
          hint="Machine records"
          to="/machine"
          source={totals}
          value={totals.data?.machineCount}
        />
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Tile
          className="md:col-span-2"
          title="Recently added styles"
          text="Open one to see its operation bulletin"
          action={
            <Link
              to="/style"
              className="font-semibold text-blue-700 hover:underline"
            >
              All styles
            </Link>
          }
        >
          <RecentStyles source={recent} />
        </Tile>
        <Tile className="md:col-span-2 xl:col-span-1" title="Go to">
          <ul className="-mx-2 grid gap-1 sm:grid-cols-2 xl:grid-cols-1">
            {[...(canAdd ? ADMIN_SHORTCUTS : []), ...SHORTCUTS].map(
              (shortcut) => (
                <li key={shortcut.to}>
                  <Link
                    to={shortcut.to}
                    className="group flex items-center gap-3 rounded-lg px-2 py-2 text-sm font-medium text-gray-900 transition-colors duration-150 hover:bg-accent-50 hover:text-accent-800"
                  >
                    <span className="accent-tile h-9 w-9 rounded-lg">
                      <shortcut.icon size={18} />
                    </span>
                    {shortcut.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </Tile>
        <OperationContent key={refreshCount} className="md:col-span-2 xl:col-span-3" />
        <Tile title="Styles by season" text="Same season names are added up">
          <BarList
            source={seasons}
            rows={getSeasonRows(seasons)}
            noun="styles"
            empty="No seasons yet"
          />
        </Tile>
        <Tile title="Styles by customer">
          <BarList
            source={customers}
            rows={getCustomerRows(customers)}
            noun="styles"
            empty="No customers yet"
          />
        </Tile>
        <Tile
          className="md:col-span-2 xl:col-span-1"
          title="Machines by type"
          text="Types with fewer than 8 machines are added up"
        >
          <BarList
            source={machines}
            rows={getMachineRows(machines)}
            noun="machines"
            empty="No machines yet"
          />
        </Tile>
      </div>
    </div>
  );
};

export default Dashboard;
