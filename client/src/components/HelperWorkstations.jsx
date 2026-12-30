import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { LuPlus, LuTrash2, LuWorkflow } from "react-icons/lu";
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
import { useAuth } from "../hooks/useAuth";
import { useScrollReturn } from "../hooks/useScrollReturn";
import { describeError } from "../utils/apiError";
import Swal, {
  confirmDelete,
  toastError,
  toastSuccess,
} from "../utils/dialogs";
import { getReferenceLink } from "../utils/referenceLinks";
import AddHelperOperations from "./AddHelperOperations";
import {
  CardsLoading,
  DragPreview,
  OperationTable,
  SortableCard,
  UnsavedOrderBar,
} from "./BulletinOperations";
import MediaUploadDialog from "./media/MediaUploadDialog";
import PageHeader from "./PageHeader";
import BackLink from "./ui/BackLink";
import { EmptyState, ErrorState } from "./ui/States";
import Tooltip from "./ui/Tooltip";

const apiUrl = import.meta.env.VITE_API_URL;

// Workstations of a layout that are worked by helpers
const HelperWorkstations = () => {
  const { user } = useAuth();
  const userRole = user?.userRole;
  const isAdmin = userRole === "Admin" || userRole === "SuperAdmin";
  const { styId: styleId, layoutId } = useParams();
  const [workstations, setWorkstations] = useState([]);
  const [originalWorkstationList, setOriginalWorkstationList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  // An image can only be stored with the number of its style
  const [styleNo, setStyleNo] = useState("");
  const [collapsed, setCollapsed] = useState(() => new Set());
  // Workstation that gets a new operation
  const [selectedWorkstation, setSelectedWorkstation] = useState(null);
  // Operation that a file is uploaded for
  const [uploadTarget, setUploadTarget] = useState(null);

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

  const getWorkstations = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await axios.get(
        `${apiUrl}/api/workstations/get-helper-workstations/${layoutId}`,
      );
      if (response.status === 200) {
        const sortedWorkstations = (response.data.data || []).sort((a, b) => {
          const seqA = a.sequence_number !== null ? a.sequence_number : 9999;
          const seqB = b.sequence_number !== null ? b.sequence_number : 9999;
          return seqA - seqB;
        });
        setWorkstations(sortedWorkstations);
        setOriginalWorkstationList([...sortedWorkstations]);
        setHasUnsavedChanges(false);
      }
    } catch (error) {
      console.error("Workstations were not loaded:", error);
      setError(error);
    } finally {
      setIsLoading(false);
    }
  };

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

  const createWorkstation = async () => {
    const { value } = await Swal.fire({
      title: "Add workstation",
      input: "text",
      inputLabel: "Workstation number",
      inputPlaceholder: "For example, HWS-01",
      showCancelButton: true,
      reverseButtons: true,
      confirmButtonText: "Add Workstation",
      showLoaderOnConfirm: true,
      allowOutsideClick: () => !Swal.isLoading(),
      inputValidator: (input) =>
        input.trim() ? undefined : "Enter a workstation number",
      preConfirm: async (input) => {
        try {
          await axios.post(
            `${apiUrl}/api/workstations/create-helper-workstation`,
            { workstationNo: input.trim(), layoutId },
            { withCredentials: true },
          );
          return input.trim();
        } catch (reason) {
          console.error("Workstation was not added:", reason);
          Swal.showValidationMessage(
            describeError(reason, "The workstation was not added.").replace(
              /^Error: /,
              "",
            ),
          );
          return false;
        }
      },
    });
    if (!value) return;
    toastSuccess("Workstation added", value);
    getWorkstations();
  };

  const handleDelete = async ({ url, noun, record, text }) => {
    const isConfirmed = await confirmDelete(`Delete this ${noun}?`, text, {
      record,
      confirmText: `Delete ${noun}`,
    });
    if (!isConfirmed) return;

    try {
      await axios.delete(url, { withCredentials: true });
      toastSuccess("Deleted", record);
      getWorkstations();
    } catch (reason) {
      console.error(`The ${noun} was not deleted:`, reason);
      toastError("Not deleted", describeError(reason, "Please try again."));
    }
  };

  const deleteWorkstation = ({ workstation_id, workstation_no }) =>
    handleDelete({
      url: `${apiUrl}/api/workstations/deleteWS/${workstation_id}`,
      noun: "workstation",
      record: workstation_no,
      text: "The workstation and its list of operations are removed from the layout. This can't be undone.",
    });

  const removeOperation = (workstation, { helper_id, helper }) =>
    handleDelete({
      url: `${apiUrl}/api/workstations/deleteHOperation/${helper_id}/${workstation.workstation_id}`,
      noun: "operation",
      record: helper?.operation_name,
      text: `It is only removed from workstation ${workstation.workstation_no}. The helper operation itself stays.`,
    });

  const handleDragStart = (event) => {
    const { active } = event;
    const draggedWorkstation = workstations.find(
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

    const oldIndex = workstations.findIndex(
      (ws) => ws.workstation_id.toString() === active.id.toString(),
    );
    const newIndex = workstations.findIndex(
      (ws) => ws.workstation_id.toString() === over.id.toString(),
    );

    if (oldIndex !== newIndex) {
      const reorderedList = arrayMove(workstations, oldIndex, newIndex);
      setWorkstations(reorderedList);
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
        text: "Only administrators can save workstation order",
        icon: "warning",
      });
      return;
    }

    const result = await Swal.fire({
      title: "Save Layout Order?",
      text: "This will update the sequence numbers for all helper workstations.",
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

      const orderData = workstations.map((ws, index) => ({
        workstation_id: ws.workstation_id,
        sequence_number: index,
      }));

      const response = await axios.put(
        `${apiUrl}/api/workstations/sequence-update`,
        orderData,
        { withCredentials: true },
      );

      if (response.status === 200 || response.status === 201) {
        setOriginalWorkstationList([...workstations]);
        setHasUnsavedChanges(false);

        Swal.fire({
          title: "Success!",
          text: "Workstation order saved successfully.",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        });
      }
    } catch (error) {
      console.error("Failed to save order:", error);

      Swal.fire({
        title: "Error!",
        text:
          error.response?.data?.message ||
          "Failed to save workstation order. Please try again.",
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
      setWorkstations([...originalWorkstationList]);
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

  useEffect(() => {
    if (layoutId) {
      getWorkstations();
    }
  }, [layoutId]);

  useEffect(() => {
    axios
      .get(`${apiUrl}/api/styles/getStyle/${styleId}`, { withCredentials: true })
      .then(({ data }) => setStyleNo(data.data?.style_no ?? ""))
      .catch((reason) => console.error("Style was not loaded:", reason));
  }, [styleId]);

  // Counts the new file in the list on screen. Loading the list again would
  // lose an order that is not saved yet
  const handleUploaded = (type) => {
    const raise = (list) =>
      list.map((workstation) => ({
        ...workstation,
        subOperations: workstation.subOperations?.map((subOp) =>
          subOp.helper_id === uploadTarget.id && subOp.helper
            ? {
                ...subOp,
                helper: {
                  ...subOp.helper,
                  [`${type}s`]: [...(subOp.helper[`${type}s`] ?? []), {}],
                },
              }
            : subOp,
        ),
      }));
    setWorkstations(raise);
    setOriginalWorkstationList(raise);
  };

  const toRow = (workstation) => (subOp) => {
    const { helper, helper_id: id } = subOp;
    const name = helper?.operation_name;
    const reference = { id, isHelper: true, styleId, from: "bulletin" };
    return {
      key: subOp.workstation_subm_id ?? `${workstation.workstation_id}-${id}`,
      id,
      code: helper?.operation_code,
      name,
      smv: helper?.mc_smv,
      machine: helper?.mc_type,
      actions: {
        videoCount: helper?.videos?.length,
        imageCount: helper?.images?.length,
        videosTo: getReferenceLink({ ...reference, kind: "videos" }),
        imagesTo: getReferenceLink({ ...reference, kind: "images" }),
        onUpload: () =>
          setUploadTarget({
            isHelper: true,
            id,
            name: name ?? "",
            styleId,
            styleNo,
          }),
        onRemove: isAdmin && (() => removeOperation(workstation, subOp)),
      },
    };
  };

  const toggle = (id) => {
    const next = new Set(collapsed);
    if (!next.delete(id)) next.add(id);
    setCollapsed(next);
  };

  useScrollReturn(!isLoading && workstations.length > 0);

  if (isLoading && !workstations.length) return <CardsLoading />;

  const addButton = isAdmin && (
    <button type="button" className="btn btn-primary" onClick={createWorkstation}>
      <LuPlus size={18} />
      Add Workstation
    </button>
  );

  return (
    <div className="px-4 py-6 md:px-8">
      {isAdmin && hasUnsavedChanges && (
        <UnsavedOrderBar
          isSaving={isSavingOrder}
          onReset={resetToOriginalOrder}
          onSave={saveLayoutOrder}
        />
      )}

      <BackLink to={`/bulletin/${styleId}`} />
      <PageHeader
        title="Helper Workstations"
        intro={`${styleNo ? `Style ${styleNo} · ` : ""}Layout ${layoutId} · ${workstations.length} ${
          workstations.length === 1 ? "workstation" : "workstations"
        }`}
      >
        {addButton}
      </PageHeader>

      <div className="mt-6">
        {error && (
          <ErrorState
            title="Workstations could not be loaded"
            text="Check your connection and try again."
            onRetry={getWorkstations}
          />
        )}
        {!error && workstations.length === 0 && (
          <EmptyState
            icon={<LuWorkflow size={22} />}
            title="No helper workstations yet"
            text="There are no helper workstations in this layout."
          >
            {addButton}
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
            items={workstations.map((ws) => ws.workstation_id.toString())}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-4">
              {workstations.map((workstation) => {
                const { workstation_id: id, workstation_no } = workstation;
                const rows = (workstation.subOperations ?? []).map(
                  toRow(workstation),
                );
                return (
                  <SortableCard
                    key={id}
                    id={id}
                    hasKind={false}
                    title={`Workstation ${workstation_no || "not assigned"}`}
                    badge={`${rows.length} ${rows.length === 1 ? "operation" : "operations"}`}
                    canReorder={isAdmin}
                    isOpen={!collapsed.has(id)}
                    onToggle={() => toggle(id)}
                    actions={
                      isAdmin && (
                        <div className="flex shrink-0 gap-1.5">
                          <Tooltip label="Add operation">
                            <button
                              type="button"
                              className="icon-btn p-2"
                              aria-label={`Add an operation to ${workstation_no}`}
                              onClick={() => setSelectedWorkstation(workstation)}
                            >
                              <LuPlus size={16} />
                            </button>
                          </Tooltip>
                          <Tooltip label="Delete workstation">
                            <button
                              type="button"
                              className="icon-btn icon-btn-danger p-2"
                              aria-label={`Delete workstation ${workstation_no}`}
                              onClick={() => deleteWorkstation(workstation)}
                            >
                              <LuTrash2 size={16} />
                            </button>
                          </Tooltip>
                        </div>
                      )
                    }
                  >
                    {rows.length ? (
                      <OperationTable rows={rows} hasCode />
                    ) : (
                      <p className="px-5 py-6 text-gray-600">
                        No operations assigned
                      </p>
                    )}
                  </SortableCard>
                );
              })}
            </div>
          </SortableContext>
          <DragOverlay>
            {activeWorkstation && (
              <DragPreview>
                Workstation {activeWorkstation.workstation_no || "not assigned"}
              </DragPreview>
            )}
          </DragOverlay>
        </DndContext>
      </div>

      {selectedWorkstation && (
        <AddHelperOperations
          workstation={selectedWorkstation}
          layoutId={layoutId}
          styleId={styleId}
          onClose={() => setSelectedWorkstation(null)}
          onAdded={() => {
            setSelectedWorkstation(null);
            getWorkstations();
          }}
        />
      )}
      {uploadTarget && (
        <MediaUploadDialog
          title="Upload media"
          target={uploadTarget}
          types={["video", "image"]}
          onUploaded={handleUploaded}
          onClose={() => setUploadTarget(null)}
        />
      )}
    </div>
  );
};

export default HelperWorkstations;
