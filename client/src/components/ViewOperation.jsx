import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useOutletContext,
} from "react-router-dom";
import axios from "axios";
import {
  LuChevronsDownUp,
  LuChevronsUpDown,
  LuClipboardList,
  LuHandHelping,
  LuListTree,
  LuPlus,
  LuSearch,
  LuTrash2,
  LuWorkflow,
} from "react-icons/lu";
import { useAuth } from "../hooks/useAuth";
import { useCurrentSection } from "../hooks/useCurrentSection";
import useStyles from "../hooks/useStyles";
import { describeError } from "../utils/apiError";
import {
  alertNotAllowed,
  confirmDelete,
  toastError,
  toastSuccess,
} from "../utils/dialogs";
import { formatDate, formatSmv } from "../utils/format";
import { countSubOperations } from "../utils/styles";
import AddOperationOB from "./AddOperationOB";
import AddSubOperationOB from "./AddSubOperationOB";
import { CardsLoading } from "./BulletinOperations";
import OperationNavigator from "./operations/OperationNavigator";
import OperationSection from "./operations/OperationSection";
import StyleOverview from "./operations/StyleOverview";
import PageHeader from "./PageHeader";
import SubOperationTable from "./SubOperationTable";
import AddTechnicalData from "./technicalDataPage/AddTechnicalData";
import BackLink from "./ui/BackLink";
import Drawer from "./ui/Drawer";
import SearchInput from "./ui/SearchInput";
import { EmptyState, ErrorState } from "./ui/States";
import Tooltip from "./ui/Tooltip";

const apiUrl = import.meta.env.VITE_API_URL;
// Kept while a sub-operation is edited on its own page
const OPEN_KEY = "expandedOperationId";
const LAST_KEY = "lastActiveOp";
const NAVIGATOR_KEY = "operationNavigator";
const HELPERS = "helpers";

// Stored as "style:id,id"
const getSavedIds = (styleId) => {
  const [style, ids] = (sessionStorage.getItem(OPEN_KEY) ?? "").split(":");
  return new Set(style === String(styleId) && ids ? ids.split(",") : []);
};

const plural = (count, noun) => `${count} ${noun}${count === 1 ? "" : "s"}`;

const SearchResults = ({ results, keyword, onPick, onClear }) =>
  results.length ? (
    <div className="card overflow-hidden">
      <p className="border-b border-gray-200 px-5 py-3 text-gray-600">
        {plural(results.length, "sub-operation")} found. Choose one to go to it.
      </p>
      <ul className="divide-y divide-gray-200">
        {results.map(({ operation, subOp }) => (
          <li key={subOp.sub_operation_id}>
            <button
              type="button"
              className="flex w-full items-center gap-4 px-5 py-2.5 text-left transition-colors duration-150 hover:bg-blue-50 focus-visible:ring-inset"
              onClick={() => onPick(operation, subOp)}
            >
              <span className="w-16 shrink-0 tabular-nums text-gray-600">
                {subOp.sub_operation_number}
              </span>
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                <span className="block text-sm font-medium text-gray-900">
                  {subOp.sub_operation_name}
                </span>
                <span className="text-gray-600">{operation.operation_name}</span>
              </span>
              <span className="shrink-0 tabular-nums text-gray-700">
                SMV {formatSmv(subOp.smv)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  ) : (
    <EmptyState
      icon={<LuSearch size={22} />}
      title="No matching sub-operations"
      text={`No name or number contains "${keyword}".`}
    >
      <button type="button" className="btn btn-secondary" onClick={onClear}>
        Clear search
      </button>
    </EmptyState>
  );

const HelperTable = ({ operations }) => (
  <div className="overflow-x-auto">
    <table className="w-full">
      <thead className="table-head">
        <tr className="text-left">
          <th scope="col" className="w-20 py-2.5 pl-5 pr-3">ID</th>
          <th scope="col" className="w-28 px-3 py-2.5">Code</th>
          <th scope="col" className="px-3 py-2.5">Operation</th>
          <th scope="col" className="w-20 px-3 py-2.5 text-right">SMV</th>
          <th scope="col" className="hidden w-36 py-2.5 pl-6 pr-5 md:table-cell">
            Created
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-200">
        {operations.map((helper) => (
          <tr key={helper.helper_id}>
            <td className="py-2.5 pl-5 pr-3 tabular-nums text-gray-600">
              {helper.helper_id}
            </td>
            <td className="px-3 py-2.5 text-gray-700 [overflow-wrap:anywhere]">
              {helper.operation_code || "N/A"}
            </td>
            <td className="px-3 py-2.5 [overflow-wrap:anywhere]">
              <span className="text-sm font-medium text-gray-900">
                {helper.operation_name || "N/A"}
              </span>
              {helper.comments && (
                <span className="block text-gray-600">{helper.comments}</span>
              )}
            </td>
            <td className="px-3 py-2.5 text-right text-sm font-semibold tabular-nums text-gray-900">
              {formatSmv(helper.mc_smv)}
            </td>
            <td className="hidden whitespace-nowrap py-2.5 pl-6 pr-5 text-gray-700 md:table-cell">
              {formatDate(helper.createdAt)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const OperationDetails = ({ styleId }) => {
  const navigate = useNavigate();
  const setPageName = useOutletContext();
  const { user } = useAuth();
  const canEdit = user?.userRole === "Admin" || user?.userRole === "SuperAdmin";

  const [style, setStyle] = useState(null);
  const [helpers, setHelpers] = useState([]);
  const [error, setError] = useState(null);
  // Undefined until known, null when the style has none
  const [layout, setLayout] = useState();
  const { stylesList, error: stylesError } = useStyles();
  // Operations that are open, as text. HELPERS stands for the helper operations
  const [openIds, setOpenIds] = useState(() => getSavedIds(styleId));
  const [hasNavigator, setHasNavigator] = useState(
    () => localStorage.getItem(NAVIGATOR_KEY) !== "hidden",
  );
  // The same list in a side panel, for screens without room beside the table
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  // { id } of the operation to scroll to. A new object scrolls again
  const [target, setTarget] = useState(null);
  const [highlightedId, setHighlightedId] = useState(null);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  // { type, operation, subOp } of the form that is open
  const [form, setForm] = useState(null);

  const loadStyle = useCallback(async () => {
    setError(null);
    try {
      const { data } = await axios.get(
        `${apiUrl}/api/operationBulleting/getOB/${styleId}`,
      );
      if (!data.data) throw new Error("The style was not found");
      setStyle(data.data);
      setHelpers(data.helperOp ?? []);
      // Back from the edit page: show the row that was edited
      const lastId = sessionStorage.getItem(LAST_KEY);
      sessionStorage.removeItem(LAST_KEY);
      if (lastId) setHighlightedId(lastId);
    } catch (reason) {
      console.error("Operations were not loaded:", reason);
      setError(reason);
    }
  }, [styleId]);

  useEffect(() => {
    loadStyle();
    axios
      .get(`${apiUrl}/api/layout/get-layout-data/${styleId}`, {
        withCredentials: true,
      })
      .then(({ data }) => setLayout(data?.data?.layout_id ? data.data : null))
      .catch((reason) => {
        console.error("Layout was not loaded:", reason);
        if (reason.response?.status === 404) setLayout(null);
        if (reason.response?.status === 401) {
          alertNotAllowed().then(() => navigate("/"));
        }
      });
  }, [styleId, loadStyle, navigate]);

  useEffect(() => {
    if (style?.style_no) setPageName(`Style ${style.style_no}`);
    return () => setPageName(null);
  }, [style, setPageName]);

  useEffect(() => {
    if (!highlightedId) return;
    document
      .getElementById(`subop-${highlightedId}`)
      ?.scrollIntoView({ block: "center" });
    const timer = setTimeout(() => setHighlightedId(null), 2500);
    return () => clearTimeout(timer);
  }, [highlightedId]);

  const operations = useMemo(() => style?.operations ?? [], [style]);
  const sections = [
    ...operations.map((operation) => ({
      id: String(operation.operation_id),
      name: operation.operation_name || "N/A",
      count: operation.subOperations?.length ?? 0,
    })),
    {
      id: HELPERS,
      name: "Helper operations",
      count: helpers.length,
      isHelper: true,
    },
  ];
  const [currentSection, setCurrentSection] = useCurrentSection(
    style && !search.trim() ? sections.map(({ id }) => `mo-${id}`) : [],
  );

  useEffect(() => {
    if (!target) return;
    const section = document.getElementById(`mo-${target.id}`);
    section?.scrollIntoView({ block: "start" });
    // The keyboard continues from here
    section?.querySelector("button")?.focus({ preventScroll: true });
  }, [target]);

  const saveOpen = (ids) => {
    setOpenIds(ids);
    sessionStorage.setItem(OPEN_KEY, `${styleId}:${[...ids].join(",")}`);
  };
  const open = (id) => {
    saveOpen(new Set(openIds).add(String(id)));
    setCurrentSection(`mo-${id}`);
  };
  const toggle = (id) => {
    const ids = new Set(openIds);
    if (!ids.delete(String(id))) ids.add(String(id));
    saveOpen(ids);
    setCurrentSection(`mo-${id}`);
  };
  const goTo = (id) => {
    setSearch("");
    setIsPanelOpen(false);
    open(id);
    setTarget({ id });
  };
  const toggleNavigator = () => {
    localStorage.setItem(NAVIGATOR_KEY, hasNavigator ? "hidden" : "shown");
    setHasNavigator(!hasNavigator);
  };

  const keyword = search.trim().toLowerCase();
  const results = useMemo(
    () =>
      !keyword
        ? []
        : operations.flatMap((operation) =>
            (operation.subOperations ?? [])
              .filter((subOp) =>
                [subOp.sub_operation_name, subOp.sub_operation_number].some(
                  (value) => String(value ?? "").toLowerCase().includes(keyword),
                ),
              )
              .map((subOp) => ({ operation, subOp })),
          ),
    [operations, keyword],
  );

  const handleDelete = async ({ id, path, noun, record, text }) => {
    const isConfirmed = await confirmDelete(`Delete this ${noun}?`, text, {
      record,
      confirmText: `Delete ${noun}`,
    });
    if (!isConfirmed) return;

    setDeletingId(id);
    try {
      await axios.delete(`${apiUrl}/api/operationBulleting/${path}`, {
        withCredentials: true,
        timeout: 30000,
      });
      toastSuccess("Deleted", record);
      await loadStyle();
    } catch (reason) {
      console.error(`The ${noun} was not deleted:`, reason);
      toastError(
        `The ${noun} was not deleted`,
        describeError(reason, "Please try again."),
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (error && !style) {
    return (
      <div className="px-4 py-6 md:px-8">
        <BackLink to="/operation-bulletin/list" />
        <ErrorState
          title="Operations could not be loaded"
          text="Check your connection and try again."
          onRetry={loadStyle}
        />
      </div>
    );
  }
  if (!style) return <CardsLoading />;

  const getNavigator = (onHide) => (
    <OperationNavigator
      sections={sections}
      currentId={currentSection?.replace("mo-", "")}
      onChoose={goTo}
      onHide={onHide}
    />
  );
  // Undefined while loading, null if the list has no such style
  const details =
    stylesList?.find(({ style_id }) => style_id === style.style_id) ??
    (stylesList || stylesError ? null : undefined);

  return (
    <div className="px-4 py-6 md:px-8">
      <BackLink to="/operation-bulletin/list" />
      <StyleOverview
        style={style}
        details={details}
        metrics={[
          ["Main operations", operations.length, "indigo"],
          ["Sub-operations", countSubOperations(style), "teal"],
          ["Helper operations", helpers.length, "violet"],
        ]}
      >
        {layout && (
          <Link
            to={`/workstation/list-view/${layout.layout_id}/${layout.style_id}/${encodeURIComponent(style.style_no)}`}
            className="btn btn-secondary"
          >
            <LuWorkflow size={16} />
            Open layout ({plural(layout.workstation_count, "workstation")})
          </Link>
        )}
        {layout === null && canEdit && (
          <Link
            to={`/layout/create-new-layout/${styleId}`}
            className="btn btn-secondary"
          >
            <LuWorkflow size={16} />
            Create Layout
          </Link>
        )}
        {canEdit && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setForm({ type: "operation" })}
          >
            <LuPlus size={18} />
            Add Operation
          </button>
        )}
      </StyleOverview>

      <div className="mt-5 flex items-start gap-5">
        {hasNavigator && (
          <aside className="card sticky top-[88px] hidden max-h-[calc(100vh-104px)] w-64 shrink-0 flex-col overflow-hidden xl:flex">
            {getNavigator(toggleNavigator)}
          </aside>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search sub-operations"
            />
            {!hasNavigator && (
              <button
                type="button"
                className="btn btn-secondary hidden xl:inline-flex"
                onClick={toggleNavigator}
              >
                <LuListTree size={16} />
                Show navigator
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary xl:hidden"
              onClick={() => setIsPanelOpen(true)}
            >
              <LuListTree size={16} />
              Go to operation
            </button>
            {!keyword && (
              <div className="flex gap-2 sm:ml-auto">
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={sections.every(({ id }) => openIds.has(id))}
                  onClick={() => saveOpen(new Set(sections.map(({ id }) => id)))}
                >
                  <LuChevronsUpDown size={16} />
                  Expand All
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={!sections.some(({ id }) => openIds.has(id))}
                  onClick={() => saveOpen(new Set())}
                >
                  <LuChevronsDownUp size={16} />
                  Collapse All
                </button>
              </div>
            )}
          </div>

          <div className="mt-4 space-y-3">
            {keyword ? (
              <SearchResults
                results={results}
                keyword={search.trim()}
                onClear={() => setSearch("")}
                onPick={(operation, subOp) => {
                  setSearch("");
                  open(operation.operation_id);
                  setHighlightedId(subOp.sub_operation_id);
                }}
              />
            ) : (
              <>
                {operations.map((operation) => {
                  const id = operation.operation_id;
                  const subOperations = operation.subOperations ?? [];
                  const showLater = (subOp) =>
                    sessionStorage.setItem(LAST_KEY, subOp.sub_operation_id);
                  return (
                    <OperationSection
                      key={id}
                      id={`mo-${id}`}
                      kind={operation.operation_type_id === 1 ? "main" : "helper"}
                      title={operation.operation_name || "N/A"}
                      subtitle={[`ID ${id}`, formatDate(operation.createdAt)]
                        .filter(Boolean)
                        .join(" · ")}
                      badge={plural(subOperations.length, "sub-operation")}
                      isOpen={openIds.has(String(id))}
                      isBusy={deletingId === `mo-${id}`}
                      onToggle={() => toggle(id)}
                      actions={
                        canEdit && (
                          <>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              aria-label={`Add sub-operation to ${operation.operation_name}`}
                              onClick={() => {
                                open(id);
                                setForm({ type: "subOperation", operation });
                              }}
                            >
                              <LuPlus size={14} />
                              Add Sub-operation
                            </button>
                            <Tooltip label="Delete operation">
                              <button
                                type="button"
                                className="icon-btn icon-btn-danger p-2"
                                aria-label={`Delete ${operation.operation_name}`}
                                disabled={Boolean(deletingId)}
                                onClick={() =>
                                  handleDelete({
                                    id: `mo-${id}`,
                                    path: `delete-mo/${id}`,
                                    noun: "operation",
                                    record: operation.operation_name,
                                    text: `Its ${plural(subOperations.length, "sub-operation")} will be deleted too. This can't be undone.`,
                                  })
                                }
                              >
                                <LuTrash2 size={16} />
                              </button>
                            </Tooltip>
                          </>
                        )
                      }
                    >
                      {subOperations.length ? (
                        <SubOperationTable
                          styleId={styleId}
                          subOperations={subOperations}
                          highlightedId={highlightedId}
                          canEdit={canEdit}
                          deletingId={deletingId}
                          onTechnicalData={(subOp) =>
                            setForm({ type: "technicalData", operation, subOp })
                          }
                          onLeave={showLater}
                          onEdit={(subOp) => {
                            showLater(subOp);
                            navigate("/operations/edit-sub-operation", {
                              state: { subOperation: subOp, operationId: id },
                            });
                          }}
                          onDelete={(subOp) =>
                            handleDelete({
                              id: subOp.sub_operation_id,
                              path: `delete-sub-operation/${subOp.sub_operation_id}`,
                              noun: "sub-operation",
                              record: subOp.sub_operation_name,
                              text: "Its machine settings will be deleted too. This can't be undone.",
                            })
                          }
                        />
                      ) : (
                        <p className="px-5 py-6 text-gray-600">
                          No sub-operations yet
                        </p>
                      )}
                    </OperationSection>
                  );
                })}

                {!operations.length && (
                  <EmptyState
                    icon={<LuClipboardList size={22} />}
                    title="No operations yet"
                    text="There are no operations set up for this style."
                  />
                )}

                <OperationSection
                  id={`mo-${HELPERS}`}
                  kind="helper"
                  title="Helper operations"
                  badge={plural(helpers.length, "operation")}
                  isOpen={openIds.has(HELPERS)}
                  onToggle={() => toggle(HELPERS)}
                >
                  {helpers.length ? (
                    <HelperTable operations={helpers} />
                  ) : (
                    <p className="flex items-center gap-2 px-5 py-6 text-gray-600">
                      <LuHandHelping size={16} />
                      No helper operations yet
                    </p>
                  )}
                </OperationSection>
              </>
            )}
          </div>
        </div>
      </div>

      {isPanelOpen && (
        <Drawer
          title="Go to operation"
          description={`Style ${style.style_no}`}
          onClose={() => setIsPanelOpen(false)}
        >
          <div className="-mx-5 -my-5">{getNavigator()}</div>
        </Drawer>
      )}

      {form?.type === "operation" && (
        <AddOperationOB
          style={style}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null);
            loadStyle();
          }}
        />
      )}
      {form?.type === "subOperation" && (
        <AddSubOperationOB
          mainOp={form.operation}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null);
            loadStyle();
          }}
        />
      )}
      {form?.type === "technicalData" && (
        <AddTechnicalData
          styleId={styleId}
          operation={form.operation}
          subOperation={form.subOp}
          user={user}
          onClose={() => {
            setForm(null);
            // The open row shows the technical data
            loadStyle();
          }}
        />
      )}
    </div>
  );
};

// Opened from the list of operations, which passes the style along
const ViewOperation = () => {
  const { state: styleId } = useLocation();
  if (styleId) return <OperationDetails key={styleId} styleId={styleId} />;
  return (
    <div className="px-4 py-6 md:px-8">
      <PageHeader title="Operation Details" />
      <div className="mt-6">
        <EmptyState
          icon={<LuClipboardList size={22} />}
          title="No style chosen"
          text="Choose a style in the list of operations first."
        >
          <Link to="/operation-bulletin/list" className="btn btn-primary">
            Go to Operations
          </Link>
        </EmptyState>
      </div>
    </div>
  );
};

export default ViewOperation;
