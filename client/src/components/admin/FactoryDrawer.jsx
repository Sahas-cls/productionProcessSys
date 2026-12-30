import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as yup from "yup";
import axios from "axios";
import { useUser } from "../../contexts/userContext";
import { useSingleSave } from "../../hooks/useSingleSave";
import { alertNotAllowed, toastSuccess } from "../../utils/dialogs";
import FormDrawer from "../ui/FormDrawer";
import FormField from "../ui/FormField";
import FactoryIcon from "./FactoryIcon";

const apiUrl = import.meta.env.VITE_API_URL;

const validations = yup.object({
  factoryCode: yup
    .string()
    .required("Factory code required")
    .min(1, "Factory code should at least include 3 characters")
    .matches(/^[A-Za-z]+$/, "Factory code should be letters only"),
  factoryName: yup
    .string()
    .required("Factory name required")
    .min(3, "Factory name should contain at least 3 characters")
    .matches(/^[A-Za-z() /]+$/, "Factory name should contain letters only"),
});

// Adds a factory, or edits the one passed in
const FactoryDrawer = ({ factory, onClose, onSaved }) => {
  const { user } = useUser();
  const navigate = useNavigate();
  const [saveError, setSaveError] = useState(null);
  const isEditing = Boolean(factory);

  const handleSubmit = useSingleSave(async (values) => {
    setSaveError(null);
    try {
      if (isEditing) {
        await axios.put(
          `${apiUrl}/api/factories/updateFactory/${factory.factory_id}`,
          values,
          { withCredentials: true },
        );
      } else {
        await axios.post(
          `${apiUrl}/api/factories/createNewFactory`,
          { ...values, userId: user?.userId ?? "" },
          { withCredentials: true },
        );
      }
      toastSuccess(
        isEditing ? "Factory updated" : "Factory created",
        `${values.factoryCode} · ${values.factoryName}`,
      );
      onSaved();
    } catch (error) {
      const res = error?.response;
      console.error("Factory operation error:", error);

      if (res?.status === 422 && res.data?.errors) {
        formik.setErrors(
          Object.fromEntries(
            res.data.errors.map(({ field, message }) => [field, message]),
          ),
        );
      } else if (res?.status === 409) {
        formik.setErrors({
          factoryCode: res.data?.message || "Factory code already exists",
        });
      } else if (res?.status === 401) {
        await alertNotAllowed();
        navigate("/");
      } else {
        setSaveError(
          (res?.status < 500 && res.data?.message) ||
            `The factory was not ${
              isEditing ? "updated" : "created"
            }. Check your connection and try again.`,
        );
      }
    }
  });

  const formik = useFormik({
    initialValues: {
      factoryCode: factory?.factory_code ?? "",
      factoryName: factory?.factory_name ?? "",
    },
    validationSchema: validations,
    onSubmit: handleSubmit,
  });

  return (
    <FormDrawer
      formik={formik}
      title={isEditing ? "Edit factory" : "Add factory"}
      description={
        isEditing
          ? `${factory.factory_code} · ${factory.factory_name}`
          : "The IE and Mechanical departments are created with it."
      }
      icon={<FactoryIcon factoryId={factory?.factory_id} />}
      saveLabel="Save Factory"
      saveError={saveError}
      onClose={onClose}
    >
      <FormField
        formik={formik}
        name="factoryCode"
        label="Factory code"
        hint="At least 3 letters, for example CAL"
        data-autofocus
      />
      <FormField
        formik={formik}
        name="factoryName"
        label="Factory name"
        hint="Letters, spaces, brackets and slashes"
      />
    </FormDrawer>
  );
};

export default FactoryDrawer;
