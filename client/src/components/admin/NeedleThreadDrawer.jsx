import { useState } from "react";
import { useFormik } from "formik";
import axios from "axios";
import { useSingleSave } from "../../hooks/useSingleSave";
import { describeError } from "../../utils/apiError";
import { toastSuccess } from "../../utils/dialogs";
import FormDrawer from "../ui/FormDrawer";
import FormField from "../ui/FormField";

// Adds a needle type or a thread category, or edits the record passed in.
// kind: an entry of NEEDLE_THREAD_KINDS
const NeedleThreadDrawer = ({ kind, record, onClose, onSaved }) => {
  const [saveError, setSaveError] = useState(null);
  const isEditing = Boolean(record);
  const name = record?.[kind.nameField];

  const handleSubmit = useSingleSave(async (values) => {
    setSaveError(null);
    try {
      await axios({
        ...(isEditing ? kind.editRequest(record, values) : kind.createRequest(values)),
        withCredentials: true,
      });
      toastSuccess(
        `${kind.title} ${isEditing ? "updated" : "added"}`,
        kind.getName(values),
      );
      onSaved();
    } catch (error) {
      console.error(`${kind.title} was not saved:`, error);
      setSaveError(
        describeError(error, `The ${kind.noun} was not saved. Please try again.`),
      );
    }
  });

  const formik = useFormik({
    initialValues: kind.getValues(record),
    validationSchema: kind.schema,
    onSubmit: handleSubmit,
  });

  return (
    <FormDrawer
      formik={formik}
      title={`${isEditing ? "Edit" : "Add"} ${kind.noun}`}
      description={isEditing ? name : kind.addText}
      icon={
        <span
          aria-hidden="true"
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${kind.accentTint} ${kind.accentText}`}
        >
          <kind.icon size={18} />
        </span>
      }
      saveLabel={`Save ${kind.title}`}
      saveError={saveError}
      onClose={onClose}
    >
      {kind.isNeedle ? (
        <>
          <FormField
            formik={formik}
            name="needleType"
            label="Needle type"
            hint="For example, DB x 1"
            data-autofocus
          />
          <FormField
            as="select"
            formik={formik}
            name="needleCategory"
            label="Needle category"
          >
            <option value="">Select a category</option>
            {kind.getCategories(record?.needle_category).map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </FormField>
        </>
      ) : (
        <>
          <FormField
            formik={formik}
            name="threadCategory"
            label="Thread category"
            hint="For example, Gramex 160. Letters, numbers, spaces, - and _"
            data-autofocus
          />
          <FormField
            as="textarea"
            rows={3}
            formik={formik}
            name="description"
            label="Description (optional)"
            aria-required={false}
          />
          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900">
            <input
              type="checkbox"
              className="h-4 w-4 accent-blue-600"
              {...formik.getFieldProps({ name: "isActive", type: "checkbox" })}
            />
            <span>
              <span className="font-medium">Active</span>
              <span className="block text-[13px] text-gray-600">
                Shown with the status Active in the list
              </span>
            </span>
          </label>
        </>
      )}
    </FormDrawer>
  );
};

export default NeedleThreadDrawer;
