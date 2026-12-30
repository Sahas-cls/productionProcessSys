import { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { useSingleSave } from "../hooks/useSingleSave";
import { describeError } from "../utils/apiError";
import { toastSuccess } from "../utils/dialogs";
import FormDrawer from "./ui/FormDrawer";
import SearchField from "./ui/SearchField";

const apiUrl = import.meta.env.VITE_API_URL;

const schema = Yup.object({
  sub_operation_id: Yup.string().required("Choose an operation"),
});

// Puts a helper operation of the style into a workstation
const AddHelperOperations = ({
  workstation,
  layoutId,
  styleId,
  onAdded,
  onClose,
}) => {
  const [operations, setOperations] = useState(null);
  const [saveError, setSaveError] = useState(null);

  useEffect(() => {
    axios
      .get(`${apiUrl}/api/helperOp/getHelperOperations/${styleId}`)
      .then(({ data }) => setOperations(data.data || []))
      .catch((error) => {
        console.error("Helper operations were not loaded:", error);
        setOperations([]);
        setSaveError(
          describeError(error, "The helper operations could not be loaded."),
        );
      });
  }, [styleId]);

  const handleSubmit = useSingleSave(async (values) => {
    setSaveError(null);
    try {
      await axios.post(
        `${apiUrl}/api/workstations/add-helper-operation/${layoutId}`,
        values,
        { withCredentials: true },
      );
      toastSuccess("Operation added", values.sub_operation_name);
      onAdded();
    } catch (error) {
      console.error("Operation was not added:", error);
      setSaveError(
        describeError(error, "The operation was not added. Please try again."),
      );
    }
  });

  const formik = useFormik({
    initialValues: {
      sub_operation_id: "",
      operation_code: "",
      mc_smv: "",
      mc_type: "",
      sub_operation_name: "",
      workstation_id: workstation.workstation_id,
      layout_id: layoutId,
    },
    validationSchema: schema,
    onSubmit: handleSubmit,
  });

  return (
    <FormDrawer
      formik={formik}
      title="Add helper operation"
      description={`Workstation ${workstation.workstation_no}`}
      saveLabel="Add Operation"
      saveError={saveError}
      onClose={onClose}
    >
      <SearchField
        formik={formik}
        name="sub_operation_id"
        label="Helper operation"
        hint="Type a name or code"
        data-autofocus
        options={operations?.map((helper) => ({
          id: helper.helper_id,
          label: helper.operation_name,
          hint: [helper.operation_code, `SMV ${helper.mc_smv || "0.00"}`]
            .filter(Boolean)
            .join(" · "),
          helper,
        }))}
        onPick={(option) =>
          formik.setValues((values) => ({
            ...values,
            sub_operation_id: option?.helper.helper_id ?? "",
            operation_code: option?.helper.operation_code ?? "",
            mc_smv: option?.helper.mc_smv ?? "",
            mc_type: option?.helper.mc_type ?? "",
            sub_operation_name: option?.helper.operation_name ?? "",
          }))
        }
      />
    </FormDrawer>
  );
};

export default AddHelperOperations;
