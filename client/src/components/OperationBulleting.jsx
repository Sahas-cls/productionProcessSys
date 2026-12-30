import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import {
  LuLoaderCircle,
  LuLock,
  LuPencil,
  LuPlus,
  LuSave,
  LuTrash2,
} from "react-icons/lu";
import useAllMachine from "../hooks/useAllMachines";
import { useLeaveWarning } from "../hooks/useLeaveWarning";
import useMachineTypes from "../hooks/useMachineTypes";
import useNeedles from "../hooks/useNeedles";
import { useSingleSave } from "../hooks/useSingleSave";
import useStyles from "../hooks/useStyles";
import useThreads from "../hooks/useTreads";
import Swal, { toastSuccess } from "../utils/dialogs";
import {
  toMachineTypeOptions,
  toNeedleOptions,
  toThreadOptions,
} from "../utils/needleThread";
import ErrorNote from "./ui/ErrorNote";
import FormField from "./ui/FormField";
import FormSection from "./ui/FormSection";
import SearchField from "./ui/SearchField";
import Tooltip from "./ui/Tooltip";

const apiUrl = import.meta.env.VITE_API_URL;
const HELPER = "2";
const LAST_KEY = "currentItem";

const forMachine = (rule, message) =>
  rule.when("mainOperation", {
    is: (value) => value && value !== HELPER,
    then: (schema) => schema.required(message),
  });

const schema = Yup.object({
  styleNumber: Yup.string().required("Choose a style"),
  mainOperation: Yup.string().required("Choose an operation type"),
  mainOperationName: forMachine(Yup.string().trim(), "Enter the main operation"),
  operationNumber: Yup.string().required("Enter the operation number"),
  operationName: Yup.string().required("Enter the operation name"),
  smv: Yup.string()
    .required("Enter the SMV")
    .matches(/^\d+(\.\d{1,2})?$/, "Use a number with up to 2 decimals"),
  remarks: Yup.string().max(500, "Use 500 characters or fewer"),
  machineNo: forMachine(Yup.string(), "Choose a machine"),
  needleCount: Yup.number()
    .typeError("Needle size must be a number")
    .positive("Use 1 or more")
    .integer("Use a whole number"),
  spi: Yup.number().typeError("Stitches per inch must be a number"),
});

const EMPTY_OPERATION = {
  operationNumber: "",
  operationName: "",
  smv: "",
  remarks: "",
  machineType: "",
  machineNo: "",
  machineName: "",
  machineBrand: "",
  machineLocation: "",
  needleTypeId: "",
  needleCount: 1,
  spi: 1,
  needleTreads: "",
  bobbinTreadLoopers: "",
};

const describeSaveError = (error, fallback) => {
  if (!error.response) {
    return "The server could not be reached. Check your connection and try again.";
  }
  if (error.response.status === 401) {
    return "Your session has ended, or you don't have permission to do this. Please log in again.";
  }
  const { message, details } = error.response.data ?? {};
  return message || details || fallback;
};

const PendingList = ({ operations, editingIndex, isSaving, onEdit, onRemove, onSave }) => (
  <section className="card overflow-hidden">
    <header className="flex flex-wrap items-center gap-3 border-b border-gray-200 px-5 py-3">
      <div className="min-w-0 flex-1">
        <h2 className="section-title">
          {operations.length} {operations.length === 1 ? "operation" : "operations"}{" "}
          not saved yet
        </h2>
        <p className="text-gray-600 [overflow-wrap:anywhere]">
          For style {operations[0].styleNumber}, main operation{" "}
          {operations[0].mainOperationName}
        </p>
      </div>
      <button
        type="button"
        className="btn btn-primary"
        disabled={isSaving || editingIndex !== null}
        title={
          editingIndex !== null ? "Finish editing the operation first" : undefined
        }
        onClick={onSave}
      >
        {isSaving ? (
          <LuLoaderCircle size={16} className="animate-spin" />
        ) : (
          <LuSave size={16} />
        )}
        {isSaving ? "Saving..." : "Save all"}
      </button>
    </header>
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="table-head">
          <tr className="text-left">
            <th scope="col" className="w-24 py-2.5 pl-5 pr-3">Number</th>
            <th scope="col" className="px-3 py-2.5">Operation</th>
            <th scope="col" className="w-20 px-3 py-2.5 text-right">SMV</th>
            <th scope="col" className="py-2.5 pl-6 pr-3">Machine</th>
            <th scope="col" className="w-28 py-2.5 pl-3 pr-5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {operations.map((operation, index) => (
            <tr key={index} className={index === editingIndex ? "bg-blue-50" : ""}>
              <td className="py-2 pl-5 pr-3 text-gray-700">
                {operation.operationNumber}
              </td>
              <td className="px-3 py-2 text-sm font-medium text-gray-900 [overflow-wrap:anywhere]">
                {operation.operationName}
              </td>
              <td className="px-3 py-2 text-right font-medium tabular-nums text-gray-900">
                {operation.smv}
              </td>
              <td className="py-2 pl-6 pr-3 text-gray-700">
                {operation.machineNo}
                <span className="block text-gray-600">{operation.machineType}</span>
              </td>
              <td className="py-2 pl-3 pr-5">
                <div className="flex justify-end gap-1.5">
                  <Tooltip label="Edit">
                    <button
                      type="button"
                      className="icon-btn p-2"
                      aria-label={`Edit ${operation.operationName}`}
                      disabled={isSaving}
                      onClick={() => onEdit(index)}
                    >
                      <LuPencil size={16} />
                    </button>
                  </Tooltip>
                  <Tooltip label="Remove">
                    <button
                      type="button"
                      className="icon-btn icon-btn-danger p-2"
                      aria-label={`Remove ${operation.operationName}`}
                      disabled={isSaving || editingIndex !== null}
                      onClick={() => onRemove(index)}
                    >
                      <LuTrash2 size={16} />
                    </button>
                  </Tooltip>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </section>
);

// Enters operations by hand. Machine operations are collected and saved
// together under one main operation. A helper operation is saved at once.
const OperationBulleting = () => {
  const { stylesList } = useStyles();
  const { machineList } = useAllMachine();
  const { machineTList } = useMachineTypes();
  const { needleList } = useNeedles();
  const { threadList } = useThreads();
  const [pending, setPending] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);

  const hasPending = pending.length > 0;
  useLeaveWarning(hasPending);
  const threads = toThreadOptions(threadList);

  // Starts the next operation of the same main operation
  const startNext = (values) => {
    setEditingIndex(null);
    formik.resetForm({
      values: {
        styleNumber: values.styleNumber,
        mainOperation: values.mainOperation,
        mainOperationName: values.mainOperationName,
        ...EMPTY_OPERATION,
      },
    });
  };

  const handleSubmit = useSingleSave(async (values) => {
    setError(null);
    if (values.mainOperation === HELPER) {
      try {
        await axios.post(
          `${apiUrl}/api/operationBulleting/createHelperOps`,
          values,
          { withCredentials: true },
        );
        toastSuccess("Helper operation saved", values.operationName);
        startNext(values);
      } catch (reason) {
        console.error("Helper operation was not saved:", reason);
        setError(
          describeSaveError(
            reason,
            "The helper operation was not saved. Please try again.",
          ),
        );
      }
      return;
    }
    setPending((list) =>
      editingIndex === null
        ? [...list, values]
        : list.map((entry, index) => (index === editingIndex ? values : entry)),
    );
    startNext(values);
  });

  const formik = useFormik({
    initialValues: {
      styleNumber: "",
      mainOperation: "",
      mainOperationName: "",
      ...EMPTY_OPERATION,
    },
    validationSchema: schema,
    onSubmit: handleSubmit,
  });
  const { values, setValues } = formik;
  const isHelper = values.mainOperation === HELPER;

  const saveAll = useSingleSave(async () => {
    setError(null);
    setIsSaving(true);
    const { styleNumber, mainOperation, mainOperationName } = pending[0];
    try {
      const { data } = await axios.post(
        `${apiUrl}/api/operationBulleting/createOB`,
        {
          styleNumber,
          mainOperation,
          mainOperationName,
          currentOPId: localStorage.getItem(LAST_KEY),
          operations: pending.map((operation) => ({
            ...operation,
            needleTypeId: operation.needleTypeId || null,
            needleCount: operation.needleCount || 1,
            styleNumber,
            mainOperation,
            mainOperationName,
          })),
        },
        { withCredentials: true },
      );
      if (data?.mainOPId) localStorage.setItem(LAST_KEY, data.mainOPId);
      toastSuccess(
        `${pending.length} ${pending.length === 1 ? "operation" : "operations"} saved`,
        `Style ${styleNumber}`,
      );
      setPending([]);
    } catch (reason) {
      console.error("Operations were not saved:", reason);
      setError(
        describeSaveError(
          reason,
          "The operations were not saved. They are still in the list.",
        ),
      );
    } finally {
      setIsSaving(false);
    }
  });

  const pickMachine = (option) => {
    const machine = option?.machine;
    if (machine?.machine_status === "inactive") {
      Swal.fire({
        title: "This machine can't be used",
        text: `${machine.machine_no} is broken or inactive.`,
        icon: "warning",
      });
    }
    const usable = machine?.machine_status === "inactive" ? null : machine;
    setValues((current) => ({
      ...current,
      machineNo: usable?.machine_no ?? "",
      machineType: usable?.machine_type ?? current.machineType,
      machineName: usable?.machine_name ?? "",
      machineBrand: usable?.machine_brand ?? "",
      machineLocation: usable?.machine_location ?? "",
    }));
  };
  const machines = machineList
    ?.filter(
      ({ machine_type }) =>
        !values.machineType || machine_type === values.machineType,
    )
    .map((machine) => ({
      id: machine.machine_no,
      label: machine.machine_no,
      hint: [
        machine.machine_name,
        machine.machine_type,
        machine.machine_status === "inactive" && "Inactive",
      ]
        .filter(Boolean)
        .join(" · "),
      machine,
    }));

  return (
    <div className="space-y-4">
      <form noValidate className="card" onSubmit={formik.handleSubmit}>
        <div className="space-y-7 p-5 md:p-6">
          <FormSection title="Main operation" className="sm:grid-cols-3">
            <SearchField
              formik={formik}
              name="styleNumber"
              label="Style"
              disabled={hasPending}
              options={stylesList?.map(({ style_no, style_name }) => ({
                id: style_no,
                label: style_no,
                hint: style_name,
              }))}
            />
            <FormField
              as="select"
              formik={formik}
              name="mainOperation"
              label="Operation type"
              disabled={hasPending}
            >
              <option value="">Select a type</option>
              <option value="1">Machine operator</option>
              <option value={HELPER}>Helper</option>
            </FormField>
            {!isHelper && (
              <FormField
                formik={formik}
                name="mainOperationName"
                label="Main operation name"
                disabled={hasPending}
              />
            )}
            {hasPending && (
              <p className="flex items-center gap-1.5 text-gray-600 sm:col-span-3">
                <LuLock size={14} className="shrink-0" />
                These stay the same until the operations below are saved,
                because they are saved together.
              </p>
            )}
          </FormSection>

          <FormSection
            title={isHelper ? "Helper operation" : "Sub-operation"}
            className="sm:grid-cols-4"
          >
            <FormField formik={formik} name="operationNumber" label="Number" />
            <div className="sm:col-span-2">
              <FormField formik={formik} name="operationName" label="Name" />
            </div>
            <FormField
              formik={formik}
              name="smv"
              label="SMV"
              hint="Up to 2 decimals"
              inputMode="decimal"
            />
            <div className="sm:col-span-4">
              <FormField
                formik={formik}
                name="remarks"
                label="Remarks (optional)"
                aria-required={false}
              />
            </div>
          </FormSection>

          {!isHelper && (
            <FormSection
              title="Machine, needle and threads"
              className="sm:grid-cols-2 lg:grid-cols-3"
            >
              <SearchField
                formik={formik}
                name="machineType"
                label="Machine type"
                hint="Narrows down the machines"
                options={toMachineTypeOptions(machineTList)}
                onPick={(option) => {
                  if (values.machineNo && option?.id !== values.machineType) {
                    setValues((current) => ({
                      ...current,
                      machineType: option?.id ?? "",
                      machineNo: "",
                      machineName: "",
                      machineBrand: "",
                      machineLocation: "",
                    }));
                  }
                }}
              />
              <SearchField
                formik={formik}
                name="machineNo"
                label="Machine"
                hint={
                  values.machineNo
                    ? [
                        values.machineName,
                        values.machineBrand,
                        values.machineLocation,
                      ]
                        .filter(Boolean)
                        .join(" · ")
                    : undefined
                }
                options={machines}
                onPick={pickMachine}
              />
              <FormField
                formik={formik}
                name="needleCount"
                label="Needle size"
                inputMode="numeric"
              />
              <SearchField
                formik={formik}
                name="needleTypeId"
                label="Needle type (optional)"
                options={toNeedleOptions(needleList)}
              />
              <SearchField
                formik={formik}
                name="needleTreads"
                label="Needle thread (optional)"
                options={threads}
              />
              <SearchField
                formik={formik}
                name="bobbinTreadLoopers"
                label="Bobbin thread or looper (optional)"
                options={threads}
              />
              <FormField
                formik={formik}
                name="spi"
                label="Stitches per inch"
                inputMode="decimal"
              />
            </FormSection>
          )}
          {error && <ErrorNote>{error}</ErrorNote>}
        </div>
        <div className="flex justify-end gap-2 rounded-b-xl border-t border-gray-200 bg-gray-50 px-5 py-3">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={formik.isSubmitting}
            onClick={() => startNext(hasPending ? pending[0] : EMPTY_TARGET)}
          >
            {editingIndex === null ? "Clear" : "Cancel editing"}
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={formik.isSubmitting || isSaving}
          >
            {formik.isSubmitting ? (
              <LuLoaderCircle size={16} className="animate-spin" />
            ) : (
              !isHelper && editingIndex === null && <LuPlus size={16} />
            )}
            {isHelper
              ? "Save Helper Operation"
              : editingIndex === null
                ? "Add to list"
                : "Update in list"}
          </button>
        </div>
      </form>

      {hasPending && (
        <PendingList
          operations={pending}
          editingIndex={editingIndex}
          isSaving={isSaving}
          onEdit={(index) => {
            setEditingIndex(index);
            formik.resetForm({ values: pending[index] });
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onRemove={(index) =>
            setPending((list) => list.filter((_, position) => position !== index))
          }
          onSave={saveAll}
        />
      )}
    </div>
  );
};

const EMPTY_TARGET = { styleNumber: "", mainOperation: "", mainOperationName: "" };

export default OperationBulleting;
