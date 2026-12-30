import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import useMachineTypes from "../hooks/useMachineTypes";
import useNeedles from "../hooks/useNeedles";
import { useSingleSave } from "../hooks/useSingleSave";
import useThreads from "../hooks/useTreads";
import { describeError } from "../utils/apiError";
import { toastSuccess } from "../utils/dialogs";
import {
  toMachineTypeOptions,
  toNeedleOptions,
  toThreadOptions,
} from "../utils/needleThread";
import FormDrawer from "./ui/FormDrawer";
import FormField from "./ui/FormField";
import FormSection from "./ui/FormSection";
import SearchField from "./ui/SearchField";

const apiUrl = import.meta.env.VITE_API_URL;

const optionalId = Yup.number().nullable();

const schema = Yup.object({
  subOperationNo: Yup.string().required("Enter the sub-operation number"),
  subOperationName: Yup.string().required("Enter the sub-operation name"),
  smv: Yup.number()
    .typeError("SMV must be a number")
    .required("Enter the SMV")
    .positive("SMV must be more than 0"),
  machineType: Yup.string().required("Choose a machine type"),
  needleCount: Yup.number()
    .typeError("Needle size must be a number")
    .required("Enter the needle size")
    .min(1, "Use 1 or more")
    .max(10, "Use 10 or less"),
  needleType: optionalId,
  needleThreads: optionalId,
  bobbinThread: optionalId,
  spi: Yup.number().typeError("SPI must be a number").nullable(),
});

// Adds a sub-operation to a main operation
const AddSubOperationOB = ({ mainOp, onSaved, onClose }) => {
  const { machineTList } = useMachineTypes();
  const { needleList } = useNeedles();
  const { threadList } = useThreads();
  const [saveError, setSaveError] = useState(null);
  const threads = toThreadOptions(threadList);

  const handleSubmit = useSingleSave(async (values) => {
    setSaveError(null);
    try {
      await axios.post(
        `${apiUrl}/api/OperationBulleting/create/sub-operation`,
        {
          ...values,
          needleType: values.needleType || null,
          needleThreads: values.needleThreads || null,
          bobbinThread: values.bobbinThread || null,
          mainOperation: mainOp.operation_name,
          mainOperation_id: mainOp.operation_id,
        },
        { withCredentials: true },
      );
      toastSuccess("Sub-operation added", values.subOperationName);
      onSaved();
    } catch (error) {
      console.error("Sub-operation was not added:", error);
      setSaveError(
        describeError(
          error,
          "The sub-operation was not added. Please try again.",
        ),
      );
    }
  });

  const formik = useFormik({
    initialValues: {
      subOperationNo: "",
      subOperationName: "",
      smv: "",
      machineType: "",
      needleCount: "",
      needleType: null,
      needleThreads: null,
      bobbinThread: null,
      spi: "",
      remark: "",
    },
    validationSchema: schema,
    onSubmit: handleSubmit,
  });

  return (
    <FormDrawer
      wide
      formik={formik}
      title="Add sub-operation"
      description={mainOp.operation_name}
      saveLabel="Save Sub-Operation"
      saveError={saveError}
      onClose={onClose}
    >
      <FormSection title="Sub-operation">
        <FormField
          formik={formik}
          name="subOperationNo"
          label="Sub-operation number"
          data-autofocus
        />
        <FormField
          formik={formik}
          name="smv"
          label="SMV"
          hint="Minutes, for example 0.45"
          inputMode="decimal"
        />
        <div className="sm:col-span-2">
          <FormField
            formik={formik}
            name="subOperationName"
            label="Sub-operation name"
          />
        </div>
      </FormSection>

      <FormSection title="Machine and needle">
        <SearchField
          formik={formik}
          name="machineType"
          label="Machine type"
          options={toMachineTypeOptions(machineTList)}
        />
        <FormField
          formik={formik}
          name="needleCount"
          label="Needle size"
          hint="1 to 10"
          inputMode="numeric"
        />
        <SearchField
          formik={formik}
          name="needleType"
          label="Needle type (optional)"
          options={toNeedleOptions(needleList)}
        />
        <FormField
          formik={formik}
          name="spi"
          label="Stitches per inch (optional)"
          inputMode="decimal"
          aria-required={false}
        />
        <SearchField
          formik={formik}
          name="needleThreads"
          label="Needle thread (optional)"
          options={threads}
        />
        <SearchField
          formik={formik}
          name="bobbinThread"
          label="Bobbin thread or looper (optional)"
          options={threads}
        />
      </FormSection>

      <FormField
        as="textarea"
        rows={3}
        formik={formik}
        name="remark"
        label="Remark (optional)"
        aria-required={false}
      />
    </FormDrawer>
  );
};

export default AddSubOperationOB;
