import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { LuClipboardList, LuLoaderCircle, LuTriangleAlert } from "react-icons/lu";
import PageHeader from "../../components/PageHeader";
import BackLink from "../../components/ui/BackLink";
import ErrorNote from "../../components/ui/ErrorNote";
import FormField from "../../components/ui/FormField";
import FormSection from "../../components/ui/FormSection";
import SearchField from "../../components/ui/SearchField";
import { EmptyState } from "../../components/ui/States";
import useMachineTypes from "../../hooks/useMachineTypes";
import useNeedles from "../../hooks/useNeedles";
import { useSingleSave } from "../../hooks/useSingleSave";
import useThreads from "../../hooks/useTreads";
import { describeError } from "../../utils/apiError";
import { confirmDiscard, toastSuccess } from "../../utils/dialogs";
import {
  toMachineTypeOptions,
  toNeedleOptions,
  toThreadOptions,
} from "../../utils/needleThread";

const apiUrl = import.meta.env.VITE_API_URL;
const LIST = "/operation-bulletin/list";

const optionalNumber = (message) => Yup.number().typeError(message).nullable();

const schema = Yup.object({
  // Saving without a name is refused by the server
  sub_operation_name: Yup.string()
    .trim()
    .required("Enter the sub-operation name"),
  smv: optionalNumber("SMV must be a number"),
  spi: optionalNumber("SPI must be a number"),
  needle_size: optionalNumber("Needle size must be a number"),
  needle_count: optionalNumber("Needle count must be a number"),
});

const toId = (value) => (value ? parseInt(value) : null);

const EditForm = ({ subOperation }) => {
  const navigate = useNavigate();
  const { machineTList } = useMachineTypes();
  const { needleList } = useNeedles();
  const { threadList } = useThreads();
  const [saveError, setSaveError] = useState(null);

  const needles = subOperation.needles ?? [];
  const needle1 = needles.find((n) => n.description === "Needle 1");
  const needle2 = needles.find((n) => n.description === "Needle 2");
  const machine = subOperation.machines?.[0];
  const threads = toThreadOptions(threadList);

  const handleSubmit = useSingleSave(async (values) => {
    setSaveError(null);
    const isSameType =
      values.machine_type === (subOperation.machine_type ?? "");
    try {
      await axios.put(
        `${apiUrl}/api/operationBulleting/edit-sub-operation/${subOperation.sub_operation_id}`,
        {
          sub_operation_name: values.sub_operation_name,
          main_operation_id: subOperation.main_operation_id || null,
          smv: parseFloat(values.smv) || 0,
          remark: values.remark,
          sub_operation_number: values.sub_operation_number,
          needle_size: values.needle_size ? parseFloat(values.needle_size) : null,
          needle_count: parseInt(values.needle_count) || 0,
          spi: parseFloat(values.spi) || 0,
          machine_type: values.machine_type,
          // The server removes the linked machine when it is not sent
          machine_id: isSameType ? (machine?.machine_id ?? null) : null,
          needle_type_id: toId(values.needle_type_id),
          needle1_thread_id: toId(values.needle1_thread_id),
          needle2_thread_id: toId(values.needle2_thread_id),
          bobbin_thread_id: toId(values.bobbin_thread_id),
          looper_thread_id: toId(values.looper_thread_id),
        },
        { withCredentials: true },
      );
      toastSuccess("Sub-operation updated", values.sub_operation_name);
      navigate(-1);
    } catch (error) {
      console.error("Sub-operation was not updated:", error);
      setSaveError(
        describeError(
          error,
          "The sub-operation was not updated. Please try again.",
        ),
      );
    }
  });

  const formik = useFormik({
    initialValues: {
      sub_operation_name: subOperation.sub_operation_name || "",
      smv: subOperation.smv || "",
      remark: subOperation.remark || "-",
      sub_operation_number: subOperation.sub_operation_number || "",
      needle_count: subOperation.needle_count || 0,
      needle_size: subOperation.needle_size || 0,
      spi: subOperation.spi || "",
      machine_type: subOperation.machine_type || "",
      needle_type_id: subOperation.needle_type?.needle_type_id ?? "",
      needle1_thread_id: needle1?.thread_id ?? "",
      needle2_thread_id: needle2?.thread_id ?? "",
      bobbin_thread_id: subOperation.bobbin_id ?? "",
      looper_thread_id: subOperation.looper_id ?? "",
    },
    validationSchema: schema,
    onSubmit: handleSubmit,
  });
  const losesMachine =
    machine && formik.values.machine_type !== (subOperation.machine_type ?? "");
  const needsNeedleType =
    !formik.values.needle_type_id &&
    (formik.values.needle1_thread_id || formik.values.needle2_thread_id);

  return (
    <form
      noValidate
      className="card mt-6 max-w-5xl"
      onSubmit={formik.handleSubmit}
    >
      <div className="space-y-8 p-5 md:p-6">
        <FormSection
          title="Sub-operation"
          className="sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="sm:col-span-2 lg:col-span-3">
            <FormField
              formik={formik}
              name="sub_operation_name"
              label="Sub-operation name"
            />
          </div>
          <FormField
            formik={formik}
            name="sub_operation_number"
            label="Number"
            hint="Can't be changed"
            disabled
          />
          <FormField
            formik={formik}
            name="smv"
            label="SMV"
            hint="Minutes, for example 0.45"
            inputMode="decimal"
          />
          <FormField
            formik={formik}
            name="spi"
            label="Stitches per inch"
            inputMode="numeric"
            aria-required={false}
          />
          <FormField
            formik={formik}
            name="needle_size"
            label="Needle size"
            inputMode="decimal"
            aria-required={false}
          />
          <FormField
            formik={formik}
            name="needle_count"
            label="Needle count"
            inputMode="numeric"
            aria-required={false}
          />
          <div className="sm:col-span-2 lg:col-span-4">
            <FormField
              as="textarea"
              rows={2}
              formik={formik}
              name="remark"
              label="Remark"
              aria-required={false}
            />
          </div>
        </FormSection>

        <FormSection title="Machine and needle">
          <SearchField
            formik={formik}
            name="machine_type"
            label="Machine type"
            selectedLabel={subOperation.machine_type}
            hint={
              machine && !losesMachine
                ? `Linked machine: ${machine.machine_no}`
                : undefined
            }
            options={toMachineTypeOptions(machineTList)}
          />
          <SearchField
            formik={formik}
            name="needle_type_id"
            label="Needle type"
            selectedLabel={subOperation.needle_type?.needle_type}
            options={toNeedleOptions(needleList)}
          />
          {losesMachine && (
            <p className="flex gap-2 text-gray-700 sm:col-span-2">
              <LuTriangleAlert size={16} className="mt-0.5 shrink-0 text-amber-600" />
              <span>
                With another machine type, machine {machine.machine_no} is no
                longer linked to this sub-operation.
              </span>
            </p>
          )}
        </FormSection>

        <FormSection title="Threads">
          <SearchField
            formik={formik}
            name="needle1_thread_id"
            label="Needle 1 thread"
            selectedLabel={needle1?.thread?.thread_category}
            options={threads}
          />
          <SearchField
            formik={formik}
            name="bobbin_thread_id"
            label="Bobbin thread"
            selectedLabel={subOperation.bobbin?.thread_category}
            options={threads}
          />
          <SearchField
            formik={formik}
            name="needle2_thread_id"
            label="Needle 2 thread"
            selectedLabel={needle2?.thread?.thread_category}
            options={threads}
          />
          <SearchField
            formik={formik}
            name="looper_thread_id"
            label="Looper thread"
            selectedLabel={subOperation.looper?.thread_category}
            options={threads}
          />
          {needsNeedleType && (
            <p className="flex gap-2 text-gray-700 sm:col-span-2">
              <LuTriangleAlert size={16} className="mt-0.5 shrink-0 text-amber-600" />
              Needle threads are only stored together with a needle type.
            </p>
          )}
        </FormSection>

        {saveError && <ErrorNote>{saveError}</ErrorNote>}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 rounded-b-xl border-t border-gray-200 bg-gray-50 px-5 py-3">
        <button
          type="button"
          className="btn btn-secondary mr-auto"
          disabled={!formik.dirty || formik.isSubmitting}
          onClick={() => formik.resetForm()}
        >
          Reset
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={formik.isSubmitting}
          onClick={async () => {
            if (!formik.dirty || (await confirmDiscard())) navigate(-1);
          }}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={formik.isSubmitting}
        >
          {formik.isSubmitting && (
            <LuLoaderCircle size={16} className="animate-spin" />
          )}
          {formik.isSubmitting ? "Saving..." : "Save Sub-Operation"}
        </button>
      </div>
    </form>
  );
};

// Opened from the operation details, which pass the sub-operation along
const EditSubOperationPage = () => {
  const { state } = useLocation();
  const subOperation = state?.subOperation;
  return (
    <div className="px-4 py-6 md:px-8">
      <BackLink to={LIST}>Back</BackLink>
      <PageHeader
        title="Edit Sub-Operation"
        intro={subOperation && `ID ${subOperation.sub_operation_id}`}
      />
      {subOperation ? (
        <EditForm subOperation={subOperation} />
      ) : (
        <div className="mt-6">
          <EmptyState
            icon={<LuClipboardList size={22} />}
            title="No sub-operation chosen"
            text="Open a style in the list of operations and choose Edit on a sub-operation."
          >
            <Link to={LIST} className="btn btn-primary">
              Go to Operations
            </Link>
          </EmptyState>
        </div>
      )}
    </div>
  );
};

export default EditSubOperationPage;
