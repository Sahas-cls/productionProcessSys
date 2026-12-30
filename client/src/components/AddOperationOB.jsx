import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { useSingleSave } from "../hooks/useSingleSave";
import { describeError } from "../utils/apiError";
import { toastSuccess } from "../utils/dialogs";
import FormDrawer from "./ui/FormDrawer";
import FormField from "./ui/FormField";

const apiUrl = import.meta.env.VITE_API_URL;

const schema = Yup.object({
  operation_type: Yup.number()
    .typeError("Choose an operation type")
    .required("Choose an operation type"),
  operation_name: Yup.string().trim().required("Enter an operation name"),
});

// Adds a main operation to a style
const AddOperationOB = ({ style, onSaved, onClose }) => {
  const [saveError, setSaveError] = useState(null);

  const handleSubmit = useSingleSave(async (values) => {
    setSaveError(null);
    try {
      await axios.post(
        `${apiUrl}/api/operationBulleting/create/main-operation`,
        { style_no: style.style_id, ...values },
        { withCredentials: true },
      );
      toastSuccess("Operation added", values.operation_name);
      onSaved();
    } catch (error) {
      console.error("Operation was not added:", error);
      setSaveError(
        describeError(error, "The operation was not added. Please try again."),
      );
    }
  });

  const formik = useFormik({
    initialValues: { operation_type: "", operation_name: "" },
    validationSchema: schema,
    onSubmit: handleSubmit,
  });

  return (
    <FormDrawer
      formik={formik}
      title="Add operation"
      description={`Style ${style.style_no}`}
      saveLabel="Save Operation"
      saveError={saveError}
      onClose={onClose}
    >
      <FormField
        as="select"
        formik={formik}
        name="operation_type"
        label="Operation type"
        data-autofocus
      >
        <option value="">Select a type</option>
        <option value="1">Main operation</option>
        <option value="2">Helper operation</option>
      </FormField>
      <FormField formik={formik} name="operation_name" label="Operation name" />
    </FormDrawer>
  );
};

export default AddOperationOB;
