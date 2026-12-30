import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { LuDownload, LuPlus, LuSearch, LuUpload, LuX } from "react-icons/lu";
import { MdPrecisionManufacturing } from "react-icons/md";
import useAllMachine from "../../hooks/useAllMachines";
import { useListFilters } from "../../hooks/useListFilters";
import { useScrollReturn } from "../../hooks/useScrollReturn";
import {
  alertNotAllowed,
  confirmDelete,
  toastError,
  toastSuccess,
} from "../../utils/dialogs";
import { downloadExcel } from "../../utils/downloadExcel";
import {
  filterMachines,
  getChoices,
  getQrValue,
  PAGE_SIZE,
} from "../../utils/machines";
import PageHeader from "../PageHeader";
import PrintableQRCode from "../PrintableQRCode";
import FilterSelect from "../ui/FilterSelect";
import Modal from "../ui/Modal";
import Pagination from "../ui/Pagination";
import SearchInput from "../ui/SearchInput";
import { EmptyState, ErrorState, SkeletonRows } from "../ui/States";
import UploadMachine from "../UploadMachine";
import MachineDrawer from "./MachineDrawer";
import MachineTable from "./MachineTable";

const apiUrl = import.meta.env.VITE_API_URL;
const FILTERS = { search: "", type: "", brand: "", location: "", status: "" };
const SETTINGS = { page: "1" };
const SELECTS = [
  { id: "type", field: "machine_type", label: "Type", all: "All types" },
  { id: "brand", field: "machine_brand", label: "Brand", all: "All brands" },
  {
    id: "location",
    field: "machine_location",
    label: "Location",
    all: "All locations",
  },
  { id: "status", field: "machine_status", label: "Status", all: "All statuses" },
];

const plural = (count, noun) => `${count} ${noun}${count === 1 ? "" : "s"}`;

const AddMachine = ({ userRole }) => {
  const canManage = userRole === "Admin" || userRole === "SuperAdmin";
  const navigate = useNavigate();
  const { machineList, isLoading, error, refresh } = useAllMachine();
  const {
    state: filters,
    hasFilters,
    setFilters,
    clearFilters,
    setPage,
  } = useListFilters(FILTERS, SETTINGS);

  // { machine } while the form is open. No machine means a new one
  const [form, setForm] = useState(null);
  const [qrMachine, setQrMachine] = useState(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const top = useRef(null);

  const machines = useMemo(() => machineList ?? [], [machineList]);
  const visible = useMemo(
    () => filterMachines(machines, filters),
    [machines, filters],
  );
  // A filter with one choice has nothing to filter
  const selects = useMemo(
    () =>
      SELECTS.map((select) => ({
        ...select,
        options: getChoices(machines, select.field),
      })).filter(({ id, options }) => options.length > 1 || filters[id]),
    [machines, filters],
  );

  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const page = Math.min(pageCount, Math.max(1, parseInt(filters.page) || 1));
  const firstIndex = (page - 1) * PAGE_SIZE;
  const pageMachines = visible.slice(firstIndex, firstIndex + PAGE_SIZE);

  const hasError = Boolean(error) && !isLoading;
  const isReady = Boolean(machineList) && !error;
  useScrollReturn(isReady);

  const handlePage = (next) => {
    setPage(next);
    top.current?.scrollIntoView({ block: "start" });
  };

  const handleExcel = async () => {
    setIsDownloading(true);
    try {
      await downloadExcel("/api/machine/getExcel", "machines.xlsx");
    } catch (err) {
      console.error("Excel download failed:", err);
      toastError(
        "Excel file not downloaded",
        "Check your connection and try again.",
      );
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDelete = async (machine) => {
    const { machine_id, machine_no, machine_name, sub_operations } = machine;
    const used = sub_operations?.length ?? 0;
    if (used > 0) {
      toastError(
        "Machine not deleted",
        `${machine_no} is still used by ${plural(used, "operation")}. Give ${
          used === 1 ? "it" : "them"
        } another machine first.`,
      );
      return;
    }
    const isConfirmed = await confirmDelete(
      "Delete this machine?",
      "This can't be undone. Its printed QR label will no longer match a machine.",
      { record: `${machine_no} · ${machine_name}`, confirmText: "Delete Machine" },
    );
    if (!isConfirmed) return;

    setDeletingId(machine_id);
    try {
      // The server sends no answer when the database refuses
      await axios.delete(`${apiUrl}/api/machine/deleteMachine/${machine_id}`, {
        withCredentials: true,
        timeout: 15000,
      });
      toastSuccess("Machine deleted", machine_no);
      await refresh();
    } catch (err) {
      const res = err.response;
      console.error("Error deleting machine:", err);
      if (res?.status === 401) {
        await alertNotAllowed();
        navigate("/");
        return;
      }
      toastError(
        "Machine not deleted",
        (res?.status < 500 && res.data?.message) ||
          "The server did not confirm it. Other records may still use this machine.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  const addButton = canManage && (
    <button type="button" className="btn btn-primary" onClick={() => setForm({})}>
      <LuPlus size={18} />
      Add Machine
    </button>
  );

  return (
    <div className="px-4 py-6 md:px-8">
      <PageHeader
        title="Machines"
        intro={
          canManage
            ? "Manage sewing machines and QR labels"
            : "Sewing machines of the group"
        }
      >
        <button
          type="button"
          className="btn btn-success"
          disabled={isDownloading}
          onClick={handleExcel}
        >
          <LuDownload size={16} />
          {isDownloading ? "Preparing..." : "Download Excel"}
        </button>
        {canManage && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setIsUploadOpen(true)}
          >
            <LuUpload size={16} />
            Upload Excel
          </button>
        )}
        {addButton}
      </PageHeader>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <SearchInput
          value={filters.search}
          onChange={(search) => setFilters({ search })}
          placeholder="Number, name, type, brand"
        />
        {selects.map(({ id, label, all, options }) => (
          <FilterSelect
            key={id}
            label={label}
            all={all}
            value={filters[id]}
            options={options}
            className="xl:w-48"
            onChange={(value) => setFilters({ [id]: value })}
          />
        ))}
      </div>

      <div
        ref={top}
        className="mt-5 flex min-h-8 scroll-mt-24 flex-wrap items-center gap-3"
      >
        <p aria-live="polite" className="text-sm text-gray-600">
          {isReady && (
            <>
              <span className="font-semibold text-gray-900">
                {hasFilters
                  ? `${visible.length} of ${plural(machines.length, "machine")}`
                  : plural(machines.length, "machine")}
              </span>
              {pageCount > 1 &&
                `, showing ${firstIndex + 1} to ${firstIndex + pageMachines.length}`}
            </>
          )}
        </p>
        {hasFilters && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={clearFilters}
          >
            <LuX size={14} />
            Clear all filters
          </button>
        )}
      </div>

      <div className="mt-3">
        {!machineList && !hasError && (
          <div className="card">
            <SkeletonRows label="Loading machines" />
          </div>
        )}

        {hasError && (
          <ErrorState
            title="Machines could not be loaded"
            text="Check your connection and try again."
            onRetry={refresh}
          />
        )}

        {isReady && visible.length > 0 && (
          <>
            <MachineTable
              machines={pageMachines}
              canManage={canManage}
              deletingId={deletingId}
              onQr={setQrMachine}
              onEdit={(machine) => setForm({ machine })}
              onDelete={handleDelete}
            />
            <Pagination page={page} pageCount={pageCount} onChange={handlePage} />
          </>
        )}

        {isReady &&
          visible.length === 0 &&
          (hasFilters ? (
            <EmptyState
              icon={<LuSearch size={22} />}
              title="No matching machines"
              text="No machine matches the search and filters. Clear a filter to see more."
            />
          ) : (
            <EmptyState
              icon={<MdPrecisionManufacturing size={22} />}
              title="No machines yet"
              text={
                canManage
                  ? "Add the first machine, or upload an Excel file."
                  : "An administrator has not added any machines."
              }
            >
              {addButton}
            </EmptyState>
          ))}
      </div>

      {form && (
        <MachineDrawer
          machine={form.machine}
          machines={machines}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null);
            refresh();
          }}
        />
      )}

      {qrMachine && (
        <Modal
          title="QR label"
          description="Holds the machine number, name and status"
          onClose={() => setQrMachine(null)}
        >
          <PrintableQRCode
            value={getQrValue({ ...qrMachine, status: qrMachine.machine_status })}
            number={qrMachine.machine_no}
            name={qrMachine.machine_name}
          />
        </Modal>
      )}

      {isUploadOpen && (
        <UploadMachine
          onClose={() => setIsUploadOpen(false)}
          onImported={refresh}
        />
      )}
    </div>
  );
};

export default AddMachine;
