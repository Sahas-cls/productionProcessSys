import { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { useSingleSave } from "../../hooks/useSingleSave";
import { describeError } from "../../utils/apiError";
import { toastSuccess } from "../../utils/dialogs";
import { ErrorState } from "../ui/States";
import FormDrawer from "../ui/FormDrawer";
import FormField from "../ui/FormField";

const apiUrl = import.meta.env.VITE_API_URL;

const schema = Yup.object({
  cuttableWidth: Yup.number()
    .typeError("Cuttable width must be a number")
    .required("Enter the cuttable width"),
  folderType: Yup.string().required("Enter the folder type"),
  finishWidth: Yup.number()
    .typeError("Finish width must be a number")
    .required("Enter the finish width"),
  needleGauge: Yup.string().required("Enter the needle gauge"),
});

// Technical data of one sub-operation
const AddTechnicalData = ({ styleId, operation, subOperation, user, onClose }) => {
  const id = subOperation.sub_operation_id;
  // Null while loading, false when it could not be loaded
  const [data, setData] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [saveError, setSaveError] = useState(null);

  useEffect(() => {
    axios
      // The server never answers for some errors
      .get(`${apiUrl}/api/operationBulleting/get-technical-data/${id}`, {
        withCredentials: true,
        timeout: 15000,
      })
      .then((response) => setData(response.data.data ?? {}))
      .catch((error) => {
        console.error("Technical data was not loaded:", error);
        setData(false);
      });
  }, [id, attempt]);

  const handleSubmit = useSingleSave(async (values) => {
    setSaveError(null);
    try {
      await axios.put(
        `${apiUrl}/api/operationBulleting/update-technical-data`,
        {
          ...values,
          style_id: styleId,
          operation_id: operation.operation_id,
          sub_operation_id: id,
          created_by: user?.username || "user",
        },
        { withCredentials: true },
      );
      toastSuccess("Technical data saved", subOperation.sub_operation_name);
      onClose();
    } catch (error) {
      console.error("Technical data was not saved:", error);
      setSaveError(
        describeError(
          error,
          "The technical data was not saved. Please try again.",
        ),
      );
    }
  });

  const formik = useFormik({
    initialValues: {
      cuttableWidth: data?.cuttable_width ?? "",
      folderType: data?.folder_type ?? "",
      finishWidth: data?.finish_width ?? "",
      needleGauge: data?.needle_gauge ?? "",
    },
    enableReinitialize: true,
    validationSchema: schema,
    onSubmit: handleSubmit,
  });

  return (
    <FormDrawer
      formik={formik}
      title="Technical data"
      description={`${subOperation.sub_operation_name} · ${operation.operation_name}`}
      saveLabel="Save Technical Data"
      saveError={saveError}
      canSave={Boolean(data)}
      onClose={onClose}
    >
      {data === false ? (
        <ErrorState
          title="Technical data could not be loaded"
          text="Check your connection and try again."
          onRetry={() => {
            setData(null);
            setAttempt(attempt + 1);
          }}
        />
      ) : !data ? (
        <div role="status" aria-label="Loading" className="space-y-6">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="space-y-2">
              <div className="skeleton h-3 w-28" />
              <div className="skeleton h-10 w-full" />
            </div>
          ))}
        </div>
      ) : (
        <>
          <FormField
            formik={formik}
            name="cuttableWidth"
            label="Cuttable width"
            inputMode="decimal"
          />
          <FormField formik={formik} name="folderType" label="Folder type" />
          <FormField
            formik={formik}
            name="finishWidth"
            label="Finish width"
            inputMode="decimal"
          />
          <FormField formik={formik} name="needleGauge" label="Needle gauge" />
        </>
      )}
    </FormDrawer>
  );
};

export default AddTechnicalData;
