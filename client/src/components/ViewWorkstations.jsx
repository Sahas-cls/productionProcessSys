import React, { useState, useEffect, useRef } from "react";
import {
  useLocation,
  useNavigate,
  useOutletContext,
  useParams,
} from "react-router-dom";
import axios from "axios";
import { IoClose } from "react-icons/io5";
import {
  LuArrowLeft,
  LuChevronDown,
  LuChevronUp,
  LuClipboardList,
  LuGripVertical,
  LuLoaderCircle,
  LuSearch,
} from "react-icons/lu";
import Swal from "../utils/dialogs";
import PageHeader from "./PageHeader";
import SearchInput from "./ui/SearchInput";
import { EmptyState, ErrorState } from "./ui/States";
import { HelperOperations, OperationCard } from "./BulletinOperations";
import AddSubOperation from "./AddSubOperation";
import { motion, AnimatePresence } from "framer-motion";
import CameraOrBrowse from "./CameraOrBrowse";
import { useAuth } from "../hooks/useAuth";
import UploadMaterial from "./UploadMaterial";
import ImageCaptureOrBrowse from "./ImageCaptureorBrows";
import TechPackUploader from "./TechPackUploader";
import FolderDocumentsUploader from "./FolderDocumentsUploader";
// Import DnD Kit components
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
import AddHelperOperations from "./AddHelperOperations";

// Dragging overlay component
const DraggingOverlay = ({ activeWorkstation }) => {
  if (!activeWorkstation) return null;

  return (
    <div className="card flex items-center gap-2 border-blue-500 px-4 py-3 shadow-raised">
      <LuGripVertical size={16} className="text-gray-500" />
      <p className="section-title">
        {activeWorkstation.operation_name || "Not assigned"}
      </p>
    </div>
  );
};

const ViewWorkstations = ({ setLayoutId, setStyleNo }) => {
  const [style, setStyle] = useState([]);
  // console.log("STYLE", style);
  const getStyle = async () => {
    // alert("calling get styles");
    try {
      const response = await axios.get(
        `${apiUrl}/api/styles/getStyle/${styleId}`,
        { withCredentials: true },
      );
      if (response.status == 200) {
        setStyle(response.data.data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getStyle();
  }, []);

  const { user, loading } = useAuth();
  const userRole = user?.userRole;
  const apiUrl = import.meta.env.VITE_API_URL;
  const location = useLocation();
  const navigate = useNavigate();
  const { state } = location;
  const { layoutId, styleId, styleNo: pStyleNo } = useParams();
  // console.log("state: ", pStyleNo);
  useEffect(() => {
    if (state?.layout) {
      setLayoutId?.(state.layout);
      setStyleNo(state.style.style.style_no);
    }
  }, [state]);

  const [workstationList, setWorkstationList] = useState([]);
  const [originalWorkstationList, setOriginalWorkstationList] = useState([]);
  const [helperList, setHelperList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const setPageName = useOutletContext();
  const [isAddingSubM, setIsAddingSubM] = useState(false);
  const [selectedWorkstation, setSelectedWorkstation] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isAddingHM, setIsAddingHM] = useState(false);
  // DnD State
  const [activeWorkstation, setActiveWorkstation] = useState(null);
  const [isSavingOrder, setIsSavingOrder] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // FIXED: Proper uploading data structure - RESTORED from working code
  const [uploadingData, setUploadingData] = useState({
    styleId: "",
    styleNo: "",
  });

  const [editingWorkstationId, setEditingWorkstationId] = useState(null);
  const [newWorkstationNo, setNewWorkstationNo] = useState("");
  const [uploadingMaterial, setUploadingMaterial] = useState(null);

  const isUploadRef = useRef(null);
  const inputRef = useRef(null);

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

  useEffect(() => {
    if (editingWorkstationId && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingWorkstationId]);

  // FIXED: Click outside handler for upload modal
  useEffect(() => {
    function handleClickOutside(event) {
      if (isUploadRef.current && !isUploadRef.current.contains(event.target)) {
        setIsUploading(false);
        setUploadingMaterial(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isUploading]);

  // FIXED: Initialize uploading data with style info - RESTORED from working code
  // console.log("style 👖: ", style);
  useEffect(() => {
    if (style && style.style_id) {
      setUploadingData({
        styleId: style.style_id,
        styleNo: style.style_no || "",
      });
    }
  }, [style]);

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

  useEffect(() => {
    const restoreScroll = () => {
      const savedScroll = sessionStorage.getItem("listScroll");
      if (savedScroll) {
        window.scrollTo(0, parseInt(savedScroll, 10));
        sessionStorage.removeItem("listScroll");
      }
    };

    if (!isLoading && workstationList.length > 0) {
      restoreScroll();
    }
  }, [isLoading, workstationList]);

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

  const handleStyleUpload = () => {
    if (!uploadingData.style_id || !uploadingData.styleNo) {
      Swal.fire({
        title: "Error",
        text: "Style information not available",
        icon: "error",
      });
      return;
    }
  };

  const helperOpDelete = async (helperId) => {
    const isDelete = await Swal.fire({
      title: `Are you sure want to delete helper operation #${helperId}`,
      icon: "warning",
      showCancelButton: true,
    });

    if (!isDelete.isConfirmed) {
      return;
    }

    try {
      const response = await axios.delete(
        `${apiUrl}/api/workstations/deleteHelper/${helperId}`,
      );
      if (response.status === 200) {
        Swal.fire({
          title: "Helper operation deleted successfully",
          icon: "success",
        });
        getWorkstations();
      }
    } catch (error) {
      console.error(error);
      Swal.fire({
        title: "Error",
        text: "Failed to delete helper operation",
        icon: "error",
      });
    }
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  // MODIFIED: Disabled since we're working with operations now
  const handleAddNewWorkstation = async () => {
    Swal.fire({
      title: "Info",
      text: "Adding new operations is not available in this view",
      icon: "info",
    });
  };

  // MODIFIED: Disabled since we're working with operations now
  const handleWorkstationDelete = async (workstation_id) => {
    Swal.fire({
      title: "Info",
      text: "Deleting operations is not available in this view",
      icon: "info",
    });
  };

  const handleDeleteSubOP = async (subOpId, wsId) => {
    const isDelete = await Swal.fire({
      title:
        "Are you sure want to delete this sub operation from your workstation?",
      icon: "question",
      showCancelButton: true,
    });

    if (!isDelete.isConfirmed) {
      return;
    }

    try {
      const response = await axios.delete(
        `${apiUrl}/api/workstations/deleteSubOperation/${subOpId}/${wsId}`,
      );

      if (response.status === 200) {
        Swal.fire({
          title: "Sub Operation delete success",
          icon: "success",
        });
        getWorkstations();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleEditWorkstation = (workstation) => {
    navigate("/workstation/edit", { state: workstation });
  };

  const openAddSubOperationModal = (workstation) => {
    setSelectedWorkstation(workstation);
    setIsAddingSubM(true);
  };

  const openAddHelperOperationModal = (workstation) => {
    setSelectedWorkstation(workstation);
    setIsAddingHM(true);
  };

  const closeAddSubOperationModal = () => {
    setIsAddingSubM(false);
    setSelectedWorkstation(null);
  };

  // MODIFIED: Disabled since we're working with operations now
  const startEditingWorkstation = (workstation) => {
    Swal.fire({
      title: "Info",
      text: "Renaming operations is not available in this view",
      icon: "info",
    });
  };

  const cancelEditing = () => {
    setEditingWorkstationId(null);
    setNewWorkstationNo("");
  };

  // MODIFIED: Disabled since we're working with operations now
  const saveWorkstationNo = async (workstationId) => {
    Swal.fire({
      title: "Info",
      text: "Renaming operations is not available in this view",
      icon: "info",
    });
  };

  // MODIFIED: Updated useEffect to call getWorkstations when styleId changes
  useEffect(() => {
    if (styleId) {
      getWorkstations();
    }
  }, [styleId, state?.layout, layoutId]);

  // ============= FIXED: CRITICAL FIX - RESTORED FROM WORKING CODE =============
  const handleUploadData = (moId, sopId, soName, subOpId) => {
    setUploadingData((prev) => ({
      ...prev,
      style_id: state?.style?.style?.style_id || styleId,
      styleNo: state?.style?.style?.style_no || pStyleNo,
      moId: moId,
      sopId: sopId,
      sopName: soName,
      subOpId: subOpId,
      operationType: "MainOperation",
    }));
  };

  const handleHWUploadData = (moId, sopId, soName, subOpId) => {
    setUploadingData((prev) => ({
      ...prev,
      style_id: state?.style?.style?.style_id || styleId,
      styleNo: state?.style?.style?.style_no || pStyleNo,
      hoId: moId || "",
      hOpName: soName || "",
      operationType: "HelperOperation",
    }));
  };
  // ============================================================================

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
      confirmButtonColor: "#2563eb",
      cancelButtonColor: "#64748b",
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
      confirmButtonColor: "#2563eb",
      cancelButtonColor: "#64748b",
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

  const openPage = (path, state) => {
    sessionStorage.setItem("listScroll", window.scrollY);
    navigate(path, { state });
  };

  const openUpload = () => {
    setUploadingMaterial(null);
    setIsUploading(true);
  };

  const toSubOperationRow = (subOp) => ({
    id: subOp.sub_operation_id,
    name: subOp.sub_operation_name,
    smv: subOp.smv,
    machine: subOp.machine_type,
    actions: {
      videoCount: subOp.media_count,
      imageCount: subOp.image_count,
      onVideos: () =>
        openPage("/sub-operation/videos", { subOpId: subOp.sub_operation_id }),
      onImages: () =>
        openPage("/sub-operation/images", { subOpId: subOp.sub_operation_id }),
      onUpload:
        isAdmin &&
        (() => {
          handleUploadData(
            subOp.main_operation_id,
            subOp.sub_operation_id,
            subOp.sub_operation_name || "Untitled Operation",
            subOp.sub_operation_id,
          );
          openUpload();
        }),
    },
  });

  const toHelperRow = (helper) => ({
    id: helper.helper_id,
    code: helper.operation_code,
    name: helper.operation_name,
    smv: helper.mc_smv,
    machine: helper.mc_type,
    actions: {
      videoCount: helper.video_count,
      imageCount: helper.image_count,
      onVideos: () =>
        openPage(`/helper/videos/${helper.helper_id}`, {
          subOpId: helper.helper_id,
          isHelper: true,
        }),
      onImages: () => openPage(`/helper/images/${helper.helper_id}`),
      onUpload: () => {
        handleHWUploadData(helper.helper_id, null, helper.operation_name, null);
        openUpload();
      },
      onDelete: isAdmin && (() => helperOpDelete(helper.helper_id)),
    },
  });

  // Searching a main operation shows all of it; otherwise only matching rows
  const keyword = searchTerm.trim().toLowerCase();
  const isMatch = (...values) =>
    values.some((value) => String(value ?? "").toLowerCase().includes(keyword));
  const visibleWorkstations = workstationList
    .map((workstation) => ({
      workstation,
      rows: workstation.subOperations
        .filter(
          (subOp) =>
            isMatch(workstation.operation_name) ||
            isMatch(
              subOp.sub_operation_name,
              subOp.sub_operation_id,
              subOp.machine_type,
            ),
        )
        .map(toSubOperationRow),
    }))
    .filter(
      ({ workstation, rows }) =>
        rows.length > 0 || isMatch(workstation.operation_name),
    );
  const visibleHelpers = helperList.filter((helper) =>
    isMatch(
      helper.operation_name,
      helper.operation_code,
      helper.helper_id,
      helper.mc_type,
    ),
  );
  // Positions are only meaningful when the whole list is on screen
  const canReorder = isAdmin && !keyword;

  if (isLoading) {
    return (
      <div role="status" aria-label="Loading" className="space-y-4 px-4 py-6 md:px-8">
        <div className="skeleton h-7 w-56" />
        <div className="skeleton h-9 w-72" />
        {[1, 2, 3].map((item) => (
          <div key={item} className="card space-y-4 p-5">
            <div className="skeleton h-4 w-1/3" />
            <div className="skeleton h-3 w-full" />
            <div className="skeleton h-3 w-5/6" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-4 py-6 md:px-8">
        <ErrorState
          title="Operations could not be loaded"
          text="Check your connection and try again."
          onRetry={getWorkstations}
        />
      </div>
    );
  }

  return (
    <div className="px-4 py-6 md:px-8">
      {isAdmin && hasUnsavedChanges && (
        <div className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-md animate-pop-in items-center gap-2 rounded-xl border border-gray-200 bg-white p-3 shadow-raised">
          <p className="mr-auto pl-1 text-[13px] font-medium text-gray-900">
            Order not saved
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={isSavingOrder}
            onClick={resetToOriginalOrder}
          >
            Reset
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={isSavingOrder}
            onClick={saveLayoutOrder}
          >
            {isSavingOrder && (
              <LuLoaderCircle size={16} className="animate-spin" />
            )}
            {isSavingOrder ? "Saving" : "Save order"}
          </button>
        </div>
      )}

      <div className="fixed bottom-4 right-4 z-30 hidden flex-col rounded-lg border border-gray-200 bg-white p-0.5 shadow-raised sm:flex">
        <button
          type="button"
          title="Go to top"
          aria-label="Go to top"
          className="icon-btn"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <LuChevronUp size={18} />
        </button>
        <button
          type="button"
          title="Go to bottom"
          aria-label="Go to bottom"
          className="icon-btn"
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

      {/* ============= FIXED: UPLOAD MODAL - EXACTLY LIKE WORKING CODE ============= */}
      <AnimatePresence>
        {!isAddingSubM && isUploading && (
          <motion.div
            ref={isUploadRef}
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 30,
            }}
            className="fixed left-0 backdrop-brightness-50 right-0 bottom-0 w-full z-50 lg:w-full lg:h-screen lg:flex lg:justify-center lg:items-center"
          >
            <div className="md:w-[100%] flex justify-center">
              {uploadingMaterial === null && (
                <UploadMaterial
                  uploadingMaterial={uploadingMaterial}
                  setUploadingMaterial={setUploadingMaterial}
                  setIsUploading={setIsUploading}
                  uploadingData={uploadingData}
                />
              )}

              {uploadingMaterial === "video" && (
                <CameraOrBrowse
                  uploadingMaterial={uploadingMaterial}
                  setUploadingMaterial={setUploadingMaterial}
                  setIsUploading={setIsUploading}
                  uploadingData={uploadingData}
                  operationType={uploadingData.operationType}
                />
              )}

              {uploadingMaterial === "image" && (
                <ImageCaptureOrBrowse
                  uploadingMaterial={uploadingMaterial}
                  setUploadingMaterial={setUploadingMaterial}
                  setIsUploading={setIsUploading}
                  uploadingData={uploadingData}
                  operationType={uploadingData.operationType}
                />
              )}

              {uploadingMaterial === "techpack" && (
                <TechPackUploader
                  uploadingMaterial={uploadingMaterial}
                  setUploadingMaterial={setUploadingMaterial}
                  setIsUploading={setIsUploading}
                  uploadingData={uploadingData}
                  isStyleLevel={true}
                />
              )}

              {uploadingMaterial === "folder" && (
                <FolderDocumentsUploader
                  uploadingMaterial={uploadingMaterial}
                  setUploadingMaterial={setUploadingMaterial}
                  setIsUploading={setIsUploading}
                  uploadingData={uploadingData}
                  isStyleLevel={true}
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* ======================================================================== */}

      {isAddingSubM && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overlay">
          <div className="modal-panel max-w-2xl w-full h-2/4">
            <div className="flex justify-between items-center border-b p-4">
              <h3 className="section-title">
                Add Sub-Operation to Operation #
                {selectedWorkstation?.operation_name}
              </h3>
              <button
                onClick={closeAddSubOperationModal}
                className="text-gray-500 hover:text-gray-700"
              >
                <IoClose className="text-2xl" />
              </button>
            </div>
            <div className="p-4">
              <AddSubOperation
                style_id={state?.layout || layoutId}
                workstation_id={selectedWorkstation?.workstation_id}
                onSuccess={() => {
                  closeAddSubOperationModal();
                  getWorkstations();
                }}
                onCancel={closeAddSubOperationModal}
              />
            </div>
          </div>
        </div>
      )}

      {isAddingHM && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overlay">
          <div className="modal-panel max-w-2xl w-full h-2/4">
            <div className="flex justify-between items-center border-b p-4">
              <h3 className="section-title">
                Add Helper Operation to Operation #
                {selectedWorkstation?.operation_name}
              </h3>
              <button
                onClick={closeAddSubOperationModal}
                className="text-gray-500 hover:text-gray-700"
              >
                <IoClose className="text-2xl" />
              </button>
            </div>
            <div className="p-4">
              <AddHelperOperations
                styleId={state?.style?.style_id || styleId}
                layoutId={state?.layout || layoutId}
                workstationId={selectedWorkstation?.workstation_id}
                onClose={() => setIsAddingHM(false)}
                onRefresh={() => getWorkstations()}
                onSuccess={() => {
                  closeAddSubOperationModal();
                  getWorkstations();
                }}
                onCancel={closeAddSubOperationModal}
              />
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        className="mb-3 inline-flex items-center gap-1.5 rounded text-[13px] font-medium text-gray-500 transition-colors hover:text-gray-900"
        onClick={() => navigate(-1)}
      >
        <LuArrowLeft size={16} />
        Back
      </button>
      <PageHeader
        title={`Style ${style.style_no || "N/A"}`}
        intro={[
          style.style_name,
          `${workstationList.length} ${workstationList.length === 1 ? "operation" : "operations"}`,
          helperList.length > 0 &&
            `${helperList.length} helper ${helperList.length === 1 ? "operation" : "operations"}`,
        ]
          .filter(Boolean)
          .join(" · ")}
      >
        <SearchInput
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Search operations"
        />
      </PageHeader>

      <div className="mt-6">
        {keyword && visibleWorkstations.length + visibleHelpers.length === 0 && (
          <EmptyState
            icon={<LuSearch size={22} />}
            title="No matching operations"
            text={`Nothing matches "${searchTerm.trim()}".`}
          >
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setSearchTerm("")}
            >
              Clear search
            </button>
          </EmptyState>
        )}
        {!keyword && workstationList.length === 0 && (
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
            items={visibleWorkstations.map(({ workstation }) =>
              workstation.workstation_id.toString(),
            )}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-4">
              {visibleWorkstations.map(({ workstation, rows }) => (
                <OperationCard
                  key={workstation.workstation_id}
                  workstation={workstation}
                  rows={rows}
                  canReorder={canReorder}
                />
              ))}
            </div>
          </SortableContext>
          <DragOverlay>
            <DraggingOverlay activeWorkstation={activeWorkstation} />
          </DragOverlay>
        </DndContext>

        {visibleHelpers.length > 0 && (
          <HelperOperations rows={visibleHelpers.map(toHelperRow)} />
        )}
      </div>
    </div>
  );
};

export default ViewWorkstations;
