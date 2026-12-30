import { useEffect, useMemo, useState } from "react";
import { useOutletContext, useParams } from "react-router-dom";
import axios from "axios";
import {
  LuChevronDown,
  LuChevronUp,
  LuChevronsDownUp,
  LuChevronsUpDown,
  LuClipboardList,
  LuImage,
  LuListTree,
  LuPlay,
  LuSearch,
} from "react-icons/lu";
import Swal from "../utils/dialogs";
import BackLink from "./ui/BackLink";
import Drawer from "./ui/Drawer";
import SearchInput from "./ui/SearchInput";
import { EmptyState, ErrorState } from "./ui/States";
import {
  CardsLoading,
  DragPreview,
  HelperOperations,
  OperationCard,
  UnsavedOrderBar,
} from "./BulletinOperations";
import MediaUploadDialog from "./media/MediaUploadDialog";
import OperationNavigator from "./operations/OperationNavigator";
import StyleOverview from "./operations/StyleOverview";
import { useAuth } from "../hooks/useAuth";
import { useCurrentSection } from "../hooks/useCurrentSection";
import { useScrollReturn } from "../hooks/useScrollReturn";
import useStyles from "../hooks/useStyles";
import {
  getBulletinView,
  getReferenceLink,
  getRowId,
  saveBulletinView,
  takeLastViewed,
} from "../utils/referenceLinks";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

const apiUrl = import.meta.env.VITE_API_URL;

const NAVIGATOR_KEY = "bulletinNavigator";
const HELPERS = "helpers";

const hasNoMedia = ({ videos, images }) => !videos && !images;

// The numbers beside them count operations, not files
const MEDIA_FILTERS = [
  { id: "all", label: "All operations", matches: () => true },
  {
    id: "videos",
    label: "With videos",
    icon: <LuPlay size={13} className="fill-current" />,
    matches: ({ videos }) => videos > 0,
  },
  {
    id: "images",
    label: "With images",
    icon: <LuImage size={14} />,
    matches: ({ images }) => images > 0,
  },
  {
    id: "none",
    label: "Without reference media",
    matches: hasNoMedia,
  },
];

const getMedia = ({ actions }) => ({
  videos: Number(actions.videoCount) || 0,
  images: Number(actions.imageCount) || 0,
});
const sumMedia = (rows) =>
  rows.map(getMedia).reduce(
    (sum, { videos, images }) => ({
      videos: sum.videos + videos,
      images: sum.images + images,
    }),
    { videos: 0, images: 0 },
  );

// How many operations have at least one reference video or image. Says nothing
// about production. Rounded down, so 100% means all of them
const MediaCoverage = ({ covered, total }) => {
  const percent = Math.floor((covered * 100) / total);
  return (
    <p
      title="Sub-operations and helper operations of this style with at least one reference video or image"
      className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-gray-600"
    >
      Reference media coverage
      <span
        aria-hidden="true"
        className="h-1.5 w-20 overflow-hidden rounded-full bg-gray-200"
      >
        <span
          className="block h-full rounded-full bg-cyan-600"
          style={{ width: `${percent}%` }}
        />
      </span>
      <span className="tabular-nums">
        <strong className="font-semibold text-gray-900">
          {covered} of {total}
        </strong>{" "}
        operations ({covered > 0 && percent < 1 ? "<1" : percent}%)
      </span>
    </p>
  );
};

// The operation bulletin of one style
const ViewWorkstations = () => {
  const { user } = useAuth();
  const userRole = user?.userRole;
  const { layoutId, styleId, styleNo: pStyleNo } = useParams();
  const collapsedKey = `bulletinCollapsed-${styleId}`;

  const [style, setStyle] = useState(null);
  const [workstationList, setWorkstationList] = useState([]);
  const [originalWorkstationList, setOriginalWorkstationList] = useState([]);
  const [helperList, setHelperList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  // { search, media }. Kept while the reference viewer is visited
  const [view, setView] = useState(() => getBulletinView(styleId));
  const { search: searchTerm = "", media: mediaFilter = "all" } = view;
  const { stylesList, error: stylesError } = useStyles();
  const [hasNavigator, setHasNavigator] = useState(
    () => localStorage.getItem(NAVIGATOR_KEY) !== "hidden",
  );
  // The same list in a side panel, for screens without room beside the table
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  // { id } of the operation to scroll to. A new object scrolls again
  const [target, setTarget] = useState(null);
  const [highlightedId, setHighlightedId] = useState(null);
  const setPageName = useOutletContext();
  // Operation that a file is uploaded for
  const [uploadTarget, setUploadTarget] = useState(null);
  // Ids of closed operations. Kept while a gallery is visited
  const [collapsed, setCollapsed] = useState(
    () => new Set(JSON.parse(sessionStorage.getItem(collapsedKey) ?? "[]")),
  );
  // DnD State
  const [activeWorkstation, setActiveWorkstation] = useState(null);
  const [isSavingOrder, setIsSavingOrder] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Configure sensors for DnD
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  // Show the style number in the breadcrumb
  useEffect(() => {
    if (style?.style_no) setPageName(`Style ${style.style_no}`);
    return () => setPageName(null);
  }, [style, setPageName]);

  // MODIFIED: Updated to handle new backend response format with helpers
  const getWorkstations = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await axios.get(
        `${apiUrl}/api/workstations/getWorkstations/${styleId}`,
      );
      // console.log("API response: ", response);

      const styleData = response.data.data;
      const helperData = response.data.helperOp;
      setStyle(styleData);

      // Process operations
      if (styleData?.operations && styleData.operations.length > 0) {
        // Transform operations into workstation-like structure
        const transformedWorkstations = styleData.operations.map(
          (operation, index) => {
            // Transform subOperations to match expected format
            const subOperations = (operation.subOperations || []).map(
              (subOp) => ({
                sub_operation_id: subOp.sub_operation_id,
                main_operation_id: subOp.main_operation_id,
                sub_operation_number: subOp.sub_operation_number,
                sub_operation_name: subOp.sub_operation_name,
                smv: subOp.smv,
                machine_type: subOp.machine_type,
                remark: subOp.remark,
                needle_count: subOp.needle_count,
                spi: subOp.spi,
                thread_id: subOp.thread_id,
                looper_id: subOp.looper_id,
                bobbin_id: subOp.bobbin_id,
                cuttable_width: subOp.cuttable_width,
                folder_type: subOp.folder_type,
                finish_width: subOp.finish_width,
                needle_gauge: subOp.needle_gauge,
                created_by: subOp.created_by,
                createdAt: subOp.createdAt,
                updatedAt: subOp.updatedAt,
                // Pass through media_count and image_count from the backend
                media_count: subOp.media_count || 0,
                image_count: subOp.image_count || 0,
                // For backward compatibility with existing code
                suboperatoin: {
                  sub_operation_id: subOp.sub_operation_id,
                  sub_operation_name: subOp.sub_operation_name,
                  smv: subOp.smv,
                  machine_type: subOp.machine_type,
                  main_operation_id: subOp.main_operation_id,
                  media_count: subOp.media_count || 0,
                  image_count: subOp.image_count || 0,
                },
              }),
            );

            return {
              workstation_id: operation.operation_id,
              workstation_no: `OP-${operation.operation_id}`,
              sequence_number: index,
              createdAt: operation.createdAt,
              updatedAt: operation.updatedAt,
              operation_id: operation.operation_id,
              operation_name: operation.operation_name,
              operation_type_id: operation.operation_type_id,
              style_no: operation.style_no,
              created_by: operation.created_by,
              subOperations: subOperations,
            };
          },
        );

        // Sort by sequence_number
        const sortedWorkstations = transformedWorkstations.sort((a, b) => {
          const seqA = a.sequence_number !== null ? a.sequence_number : 9999;
          const seqB = b.sequence_number !== null ? b.sequence_number : 9999;
          return seqA - seqB;
        });

        setWorkstationList(sortedWorkstations);
        setOriginalWorkstationList([...sortedWorkstations]);
      } else {
        setWorkstationList([]);
        setOriginalWorkstationList([]);
      }

      // Process helpers
      if (helperData?.helpers && helperData.helpers.length > 0) {
        setHelperList(helperData.helpers);
      } else {
        setHelperList([]);
      }

      setHasUnsavedChanges(false);
    } catch (error) {
      console.error("Error fetching workstations:", error);
      setError("Failed to load workstation data");
    } finally {
      setIsLoading(false);
    }
  };

  const isReady = !isLoading && !error;
  useScrollReturn(isReady);

  // Back from the reference viewer: show the operation that was viewed last
  useEffect(() => {
    if (isReady) setHighlightedId(takeLastViewed(styleId));
  }, [isReady, styleId]);

  useEffect(() => {
    if (!highlightedId) return;
    const row = document.getElementById(highlightedId);
    const { top, bottom } = row?.getBoundingClientRect() ?? {};
    // Leaves the page where it was when the row is on screen
    if (row && (top < 140 || bottom > window.innerHeight)) {
      row.scrollIntoView({ block: "center" });
    }
    const timer = setTimeout(() => setHighlightedId(null), 2500);
    return () => clearTimeout(timer);
  }, [highlightedId]);

  useEffect(() => {
    if (!target) return;
    const section = document.getElementById(`mo-${target.id}`);
    section?.scrollIntoView({ block: "start" });
    // The keyboard continues from here
    section
      ?.querySelector("button[aria-expanded]")
      ?.focus({ preventScroll: true });
  }, [target]);

  const checkForChanges = (newList) => {
    if (originalWorkstationList.length !== newList.length) {
      setHasUnsavedChanges(true);
      return;
    }

    const hasChanged = newList.some((ws, index) => {
      const originalWs = originalWorkstationList[index];
      return originalWs && ws.workstation_id !== originalWs.workstation_id;
    });

    setHasUnsavedChanges(hasChanged);
  };

  useEffect(() => {
    if (styleId) {
      getWorkstations();
    }
  }, [styleId, layoutId]);

  const handleDragStart = (event) => {
    const { active } = event;
    const draggedWorkstation = workstationList.find(
      (ws) => ws.workstation_id.toString() === active.id.toString(),
    );
    setActiveWorkstation(draggedWorkstation);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      setActiveWorkstation(null);
      return;
    }

    if (userRole !== "Admin" && userRole !== "SuperAdmin") {
      Swal.fire({
        title: "Permission Denied",
        text: "Only administrators can reorder workstations",
        icon: "warning",
      });
      setActiveWorkstation(null);
      return;
    }

    const oldIndex = workstationList.findIndex(
      (ws) => ws.workstation_id.toString() === active.id.toString(),
    );
    const newIndex = workstationList.findIndex(
      (ws) => ws.workstation_id.toString() === over.id.toString(),
    );

    if (oldIndex !== newIndex) {
      const reorderedList = arrayMove(workstationList, oldIndex, newIndex);
      setWorkstationList(reorderedList);
      checkForChanges(reorderedList);

      Swal.fire({
        toast: true,
        position: "bottom-end",
        icon: "info",
        title: "Order Changed",
        text: 'Choose "Save order" to keep it.',
        timer: 2000,
        showConfirmButton: false,
        timerProgressBar: true,
      });
    }

    setActiveWorkstation(null);
  };

  const handleDragCancel = () => {
    setActiveWorkstation(null);
  };

  // MODIFIED: Updated saveLayoutOrder to handle operations
  const saveLayoutOrder = async () => {
    if (!hasUnsavedChanges) {
      Swal.fire({
        title: "No Changes",
        text: "No changes detected to save.",
        icon: "info",
        timer: 1500,
        showConfirmButton: false,
      });
      return;
    }

    if (userRole !== "Admin" && userRole !== "SuperAdmin") {
      Swal.fire({
        title: "Permission Denied",
        text: "Only administrators can save operation order",
        icon: "warning",
      });
      return;
    }

    const result = await Swal.fire({
      title: "Save Layout Order?",
      text: "This will update the sequence numbers for all operations.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#4f46e5",
      cancelButtonColor: "#5b6b82",
      confirmButtonText: "Yes, save it!",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) {
      return;
    }

    try {
      setIsSavingOrder(true);

      const orderData = workstationList.map((ws, index) => ({
        operation_id: ws.operation_id,
        sequence_number: index,
      }));

      const response = await axios.put(
        `${apiUrl}/api/workstations/sequence-update`,
        orderData,
        { withCredentials: true },
      );

      if (response.status === 200 || response.status === 201) {
        setOriginalWorkstationList([...workstationList]);
        setHasUnsavedChanges(false);

        Swal.fire({
          title: "Success!",
          text: "Operation order saved successfully.",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        });
        getWorkstations();
      }
    } catch (error) {
      console.error("Failed to save order:", error);

      Swal.fire({
        title: "Error!",
        text:
          error.response?.data?.message ||
          "Failed to save operation order. Please try again.",
        icon: "error",
        timer: 3000,
      });
    } finally {
      setIsSavingOrder(false);
    }
  };

  const resetToOriginalOrder = async () => {
    if (!hasUnsavedChanges) {
      return;
    }

    const result = await Swal.fire({
      title: "Reset Changes?",
      text: "This will discard all unsaved changes and restore the original order.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#4f46e5",
      cancelButtonColor: "#5b6b82",
      confirmButtonText: "Yes, reset!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      setWorkstationList([...originalWorkstationList]);
      setHasUnsavedChanges(false);

      Swal.fire({
        title: "Reset!",
        text: "Changes have been discarded.",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
    }
  };

  const isAdmin = userRole === "Admin" || userRole === "SuperAdmin";

  const styleNo = style?.style_no ?? pStyleNo;

  // Raises the count of one row only. Loading the list again would lose an
  // order that is not saved yet
  const handleUploaded = (type) => {
    const { isHelper, id } = uploadTarget;
    if (type === "techpack") return;
    const field = isHelper
      ? `${type}_count`
      : type === "video"
        ? "media_count"
        : "image_count";
    const raise = (row) => ({ ...row, [field]: (Number(row[field]) || 0) + 1 });

    if (isHelper) {
      setHelperList((list) =>
        list.map((helper) => (helper.helper_id === id ? raise(helper) : helper)),
      );
      return;
    }
    const raiseIn = (list) =>
      list.map((workstation) => ({
        ...workstation,
        subOperations: workstation.subOperations.map((subOp) =>
          subOp.sub_operation_id === id ? raise(subOp) : subOp,
        ),
      }));
    setWorkstationList(raiseIn);
    setOriginalWorkstationList(raiseIn);
  };

  const updateCollapsed = (ids) => {
    setCollapsed(new Set(ids));
    sessionStorage.setItem(collapsedKey, JSON.stringify([...ids]));
  };
  const updateView = (change) => {
    const next = { ...view, ...change };
    setView(next);
    saveBulletinView(styleId, next);
  };
  const setSearchTerm = (search) => updateView({ search });
  const showAll = () => updateView({ search: "", media: "all" });

  const toSubOperationRow = (subOp) => {
    const id = subOp.sub_operation_id;
    const name = subOp.sub_operation_name;
    const reference = { id, styleId, from: "bulletin" };
    return {
      id,
      rowId: getRowId(id),
      name,
      smv: subOp.smv,
      machine: subOp.machine_type,
      actions: {
        videoCount: subOp.media_count,
        imageCount: subOp.image_count,
        videosTo: getReferenceLink({ ...reference, kind: "videos" }),
        imagesTo: getReferenceLink({ ...reference, kind: "images" }),
        onUpload:
          isAdmin &&
          (() =>
            setUploadTarget({
              id,
              name: name || "Untitled Operation",
              mainOperationId: subOp.main_operation_id,
              styleId,
              styleNo,
            })),
      },
    };
  };

  const toHelperRow = (helper) => {
    const id = helper.helper_id;
    const name = helper.operation_name;
    const reference = { id, isHelper: true, styleId, from: "bulletin" };
    return {
      id,
      rowId: getRowId(id, true),
      code: helper.operation_code,
      name,
      smv: helper.mc_smv,
      machine: helper.mc_type,
      actions: {
        videoCount: helper.video_count,
        imageCount: helper.image_count,
        videosTo: getReferenceLink({ ...reference, kind: "videos" }),
        imagesTo: getReferenceLink({ ...reference, kind: "images" }),
        onUpload: () =>
          setUploadTarget({ isHelper: true, id, name: name ?? "", styleId, styleNo }),
      },
    };
  };

  // Searching a main operation shows all of it; otherwise only matching rows
  const keyword = searchTerm.trim().toLowerCase();
  const isMatch = (...values) =>
    values.some((value) => String(value ?? "").toLowerCase().includes(keyword));
  const { matches: hasMedia } =
    MEDIA_FILTERS.find(({ id }) => id === mediaFilter) ?? MEDIA_FILTERS[0];
  const isFiltered = Boolean(keyword) || mediaFilter !== "all";
  const matchesMedia = (row) => hasMedia(getMedia(row));

  const operationRows = workstationList.map((workstation) => ({
    workstation,
    rows: workstation.subOperations.map(toSubOperationRow),
  }));
  const helperRows = helperList.map(toHelperRow);
  const allRows = [...operationRows.flatMap(({ rows }) => rows), ...helperRows];
  // Files. The filters and the coverage count operations instead
  const mediaTotals = sumMedia(allRows);
  const getMatchCount = (matches) =>
    allRows.filter((row) => matches(getMedia(row))).length;

  const visibleOperations = operationRows
    .map(({ workstation, rows }) => ({
      workstation,
      rows: rows
        .filter(
          (row) =>
            isMatch(workstation.operation_name) ||
            isMatch(row.name, row.id, row.machine),
        )
        .filter(matchesMedia),
    }))
    .filter(
      ({ workstation, rows }) =>
        rows.length > 0 ||
        (mediaFilter === "all" && isMatch(workstation.operation_name)),
    );
  const visibleHelpers = helperRows
    .filter((row) => isMatch(row.name, row.code, row.id, row.machine))
    .filter(matchesMedia);

  // Positions are only meaningful when the whole list is on screen
  const canReorder = isAdmin && !isFiltered;

  // What the navigator lists, and what Expand all works on
  const sections = [
    ...visibleOperations.map(({ workstation, rows }) => ({
      id: String(workstation.workstation_id),
      name: workstation.operation_name || "Not assigned",
      count: rows.length,
      media: sumMedia(rows),
    })),
    ...(visibleHelpers.length
      ? [
          {
            id: HELPERS,
            name: "Helper operations",
            count: visibleHelpers.length,
            media: sumMedia(visibleHelpers),
            isHelper: true,
          },
        ]
      : []),
  ];
  const [currentSection, setCurrentSection] = useCurrentSection(
    isReady ? sections.map(({ id }) => `mo-${id}`) : [],
  );

  // Stored as text. Older entries of this browser session hold numbers
  const closedIds = new Set([...collapsed].map(String));
  // Search results are always open
  const isOpen = (id) => Boolean(keyword) || !closedIds.has(String(id));
  const toggle = (id) => {
    if (keyword) return;
    const next = new Set(closedIds);
    if (!next.delete(String(id))) next.add(String(id));
    updateCollapsed(next);
    setCurrentSection(`mo-${id}`);
  };
  const goTo = (id) => {
    const next = new Set(closedIds);
    next.delete(id);
    updateCollapsed(next);
    setIsPanelOpen(false);
    setCurrentSection(`mo-${id}`);
    setTarget({ id });
  };
  const isAllCollapsed =
    sections.length > 0 && sections.every(({ id }) => closedIds.has(id));
  const toggleNavigator = () => {
    localStorage.setItem(NAVIGATOR_KEY, hasNavigator ? "hidden" : "shown");
    setHasNavigator(!hasNavigator);
  };

  // Undefined while loading, null if the list has no such style
  const details = useMemo(
    () =>
      stylesList?.find(({ style_id }) => String(style_id) === styleId) ??
      (stylesList || stylesError ? null : undefined),
    [stylesList, stylesError, styleId],
  );

  if (isLoading && !style) return <CardsLoading />;

  if (error) {
    return (
      <div className="px-4 py-6 md:px-8">
        <BackLink to="/bulletin/list-view" />
        <ErrorState
          title="Operations could not be loaded"
          text="Check your connection and try again."
          onRetry={getWorkstations}
        />
      </div>
    );
  }

  const getNavigator = (onHide) => (
    <OperationNavigator
      sections={sections}
      currentId={currentSection?.replace("mo-", "")}
      onChoose={goTo}
      onHide={onHide}
    />
  );
  const hasRows = workstationList.length + helperList.length > 0;

  return (
    <div className="px-4 py-6 md:px-8">
      {isAdmin && hasUnsavedChanges && (
        <UnsavedOrderBar
          isSaving={isSavingOrder}
          onReset={resetToOriginalOrder}
          onSave={saveLayoutOrder}
        />
      )}

      <div className="fixed bottom-4 right-4 z-30 flex flex-col rounded-lg border border-gray-200 bg-white p-0.5 shadow-raised">
        {hasRows && (
          <button
            type="button"
            title="Go to operation"
            aria-label="Go to operation"
            className={`icon-btn p-3 sm:p-2 ${hasNavigator ? "xl:hidden" : ""}`}
            onClick={() => setIsPanelOpen(true)}
          >
            <LuListTree size={18} />
          </button>
        )}
        <button
          type="button"
          title="Go to top"
          aria-label="Go to top"
          className="icon-btn hidden sm:block"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <LuChevronUp size={18} />
        </button>
        <button
          type="button"
          title="Go to bottom"
          aria-label="Go to bottom"
          className="icon-btn hidden sm:block"
          onClick={() =>
            window.scrollTo({
              top: document.documentElement.scrollHeight,
              behavior: "smooth",
            })
          }
        >
          <LuChevronDown size={18} />
        </button>
      </div>

      <BackLink to="/bulletin/list-view" />
      <StyleOverview
        style={{ ...style, style_no: styleNo }}
        details={details}
        metrics={[
          ["Main operations", workstationList.length, "indigo"],
          ["Sub-operations", allRows.length - helperRows.length, "teal"],
          ["Helper operations", helperRows.length, "violet"],
          ["Video files", mediaTotals.videos, "indigo"],
          ["Image files", mediaTotals.images, "teal"],
        ]}
      />

      <div className="mt-5 flex items-start gap-5">
        {hasNavigator && hasRows && (
          <aside className="card sticky top-[88px] hidden max-h-[calc(100vh-104px)] w-64 shrink-0 flex-col overflow-hidden xl:flex">
            {getNavigator(toggleNavigator)}
          </aside>
        )}

        <div className="min-w-0 flex-1">
          {hasRows && (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <SearchInput
                  value={searchTerm}
                  onChange={setSearchTerm}
                  placeholder="Search operations"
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
                {sections.length > 1 && !keyword && (
                  <button
                    type="button"
                    className="btn btn-secondary sm:ml-auto"
                    onClick={() =>
                      updateCollapsed(
                        isAllCollapsed ? [] : sections.map(({ id }) => id),
                      )
                    }
                  >
                    {isAllCollapsed ? (
                      <LuChevronsUpDown size={16} />
                    ) : (
                      <LuChevronsDownUp size={16} />
                    )}
                    {isAllCollapsed ? "Expand all" : "Collapse all"}
                  </button>
                )}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5">
                <div
                  role="group"
                  aria-label="Reference media"
                  className="flex flex-wrap items-center gap-2"
                >
                  {MEDIA_FILTERS.map(({ id, label, icon, matches }) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={mediaFilter === id}
                      title={`${getMatchCount(matches)} of ${allRows.length} operations`}
                      className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition-colors duration-150 sm:min-h-8 ${
                        mediaFilter === id
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-gray-200 bg-white text-gray-700 hover:border-blue-400 hover:text-blue-700"
                      }`}
                      onClick={() => updateView({ media: id })}
                    >
                      {icon}
                      {label}
                      <span
                        className={`tabular-nums ${mediaFilter === id ? "text-blue-100" : "text-gray-500"}`}
                      >
                        {getMatchCount(matches)}
                      </span>
                    </button>
                  ))}
                </div>
                {allRows.length > 0 && (
                  <MediaCoverage
                    covered={allRows.length - getMatchCount(hasNoMedia)}
                    total={allRows.length}
                  />
                )}
              </div>
            </>
          )}

          <div className={`space-y-3 ${hasRows ? "mt-4" : ""}`}>
            {isFiltered && hasRows && !sections.length && (
              <EmptyState
                icon={<LuSearch size={22} />}
                title="No matching operations"
                text={
                  keyword
                    ? `Nothing matches "${searchTerm.trim()}"${mediaFilter === "all" ? "" : " with this filter"}.`
                    : "No operation of this style matches the filter."
                }
              >
                <button type="button" className="btn btn-secondary" onClick={showAll}>
                  Show all operations
                </button>
              </EmptyState>
            )}
            {!isFiltered && workstationList.length === 0 && (
              <EmptyState
                icon={<LuClipboardList size={22} />}
                title="No operations yet"
                text="There are no operations set up for this style."
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={getWorkstations}
                >
                  Refresh
                </button>
              </EmptyState>
            )}

            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragCancel={handleDragCancel}
            >
              <SortableContext
                items={visibleOperations.map(({ workstation }) =>
                  workstation.workstation_id.toString(),
                )}
                strategy={verticalListSortingStrategy}
              >
                {visibleOperations.map(({ workstation, rows }) => (
                  <OperationCard
                    key={workstation.workstation_id}
                    workstation={workstation}
                    rows={rows}
                    highlightedId={highlightedId}
                    canReorder={canReorder}
                    isOpen={isOpen(workstation.workstation_id)}
                    onToggle={() => toggle(workstation.workstation_id)}
                  />
                ))}
              </SortableContext>
              <DragOverlay>
                {activeWorkstation && (
                  <DragPreview>
                    {activeWorkstation.operation_name || "Not assigned"}
                  </DragPreview>
                )}
              </DragOverlay>
            </DndContext>

            {visibleHelpers.length > 0 && (
              <HelperOperations
                id={`mo-${HELPERS}`}
                rows={visibleHelpers}
                total={helperRows.length}
                highlightedId={highlightedId}
                isOpen={isOpen(HELPERS)}
                onToggle={() => toggle(HELPERS)}
              />
            )}
          </div>
        </div>
      </div>

      {isPanelOpen && (
        <Drawer
          title="Go to operation"
          description={`Style ${styleNo ?? ""}`}
          onClose={() => setIsPanelOpen(false)}
        >
          <div className="-mx-5 -my-5">{getNavigator()}</div>
        </Drawer>
      )}

      {uploadTarget && (
        <MediaUploadDialog
          title="Upload media"
          target={uploadTarget}
          types={["video", "image", "techpack"]}
          onUploaded={handleUploaded}
          onClose={() => setUploadTarget(null)}
        />
      )}
    </div>
  );
};

export default ViewWorkstations;
