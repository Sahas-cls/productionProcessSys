import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as yup from "yup";
import axios from "axios";
import { LuShirt } from "react-icons/lu";
import { useSingleSave } from "../../hooks/useSingleSave";
import { alertNotAllowed, toastSuccess } from "../../utils/dialogs";
import { getStyleImages } from "../../utils/styles";
import { trackUpload, UPLOAD_START } from "../../utils/uploadProgress";
import FormDrawer from "../ui/FormDrawer";
import FormField from "../ui/FormField";
import StyleImageField from "./StyleImageField";

const stylesUrl = `${import.meta.env.VITE_API_URL}/api/styles`;

const getText = (label) =>
  yup
    .string()
    .required(`${label} is required`)
    .matches(
      /^[A-Za-z0-9- /]+$/,
      `${label} can only contain letters, numbers, spaces, - and /`,
    )
    // The server refuses shorter values
    .test(
      "length",
      `${label} must be at least 3 characters`,
      (value) => !value || value.trim().length >= 3,
    );

const schema = yup.object({
  styleFactory: yup.string().required("Factory is required"),
  styleCustomer: yup.string().required("Customer is required"),
  styleSeason: yup.string().required("Season is required"),
  styleNo: getText("Style number"),
  styleName: getText("Style name"),
  styleDescription: yup
    .string()
    .max(255, "Description can be at most 255 characters"),
});

const getFormData = ({ frontImage, backImage, ...fields }, saved, isEditing) => {
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => formData.append(key, value));
  if (frontImage?.file) formData.append("frontImage", frontImage.file);
  if (backImage?.file) formData.append("backImage", backImage.file);
  if (!isEditing) return formData;

  const kept = [];
  if (saved.front && frontImage && !frontImage.file) {
    kept.push({ path: saved.front.url, type: "front" });
  }
  if (saved.back && backImage && !backImage.file) {
    kept.push({ path: saved.back.url, type: "back" });
  }
  if (saved.front && !frontImage) formData.append("removeFrontImage", "true");
  if (saved.back && !backImage) formData.append("removeBackImage", "true");
  formData.append("existingImages", JSON.stringify(kept));
  return formData;
};

const getSaved = (style, type) => {
  const image = style && getStyleImages(style).find((item) => item.type === type);
  return image ? { url: image.url } : null;
};

const getSaveError = (error, isEditing) => {
  if (error.code === "ECONNABORTED") {
    return "Saving took too long. Check your connection and the style list before you try again.";
  }
  const { status, data } = error.response ?? {};
  return (
    (status < 500 &&
      (data?.errors?.map(({ message }) => message).join(". ") ||
        data?.message)) ||
    `The style was not ${
      isEditing ? "updated" : "created"
    }. Check your connection and try again.`
  );
};

// Adds a style, or edits the one passed in. Each list is null until loaded.
const StyleDrawer = ({
  style,
  factories,
  customers,
  seasons,
  onClose,
  onSaved,
}) => {
  const navigate = useNavigate();
  const [saveError, setSaveError] = useState(null);
  // Only while new images are sent
  const [progress, setProgress] = useState(null);
  const isEditing = Boolean(style);
  const [saved] = useState({
    front: getSaved(style, "front"),
    back: getSaved(style, "back"),
  });

  const handleSubmit = useSingleSave(async (values) => {
    setSaveError(null);
    const hasNewImage = Boolean(values.frontImage?.file || values.backImage?.file);
    if (hasNewImage) setProgress(UPLOAD_START);
    const formData = getFormData(values, saved, isEditing);
    const config = {
      headers: { "Content-Type": "multipart/form-data" },
      withCredentials: true,
      timeout: 30000,
      onUploadProgress: hasNewImage ? trackUpload(setProgress) : undefined,
    };
    try {
      if (isEditing) {
        await axios.put(
          `${stylesUrl}/editStyle/${style.style_id}`,
          formData,
          config,
        );
      } else {
        await axios.post(`${stylesUrl}/addStyle`, formData, config);
      }
      toastSuccess(
        isEditing ? "Style updated" : "Style created",
        `${values.styleNo} · ${values.styleName}`,
      );
      onSaved();
    } catch (error) {
      console.error("Style operation error:", error);
      if (error.response?.status === 401) {
        await alertNotAllowed();
        navigate("/");
        return;
      }
      setSaveError(getSaveError(error, isEditing));
    } finally {
      setProgress(null);
    }
  });

  const formik = useFormik({
    initialValues: {
      styleFactory: style?.factory_id.toString() ?? "",
      styleCustomer: style?.customer_id.toString() ?? "",
      styleSeason: style?.season_id?.toString() ?? "",
      styleNo: style?.style_no ?? "",
      poNumber: style?.po_number ?? "",
      styleName: style?.style_name ?? "",
      styleDescription: style?.style_description ?? "",
      userId: localStorage.getItem("userId"),
      frontImage: saved.front,
      backImage: saved.back,
    },
    validationSchema: schema,
    onSubmit: handleSubmit,
  });
  const { styleCustomer } = formik.values;

  const customerSeasons = (seasons ?? []).filter(
    ({ customer_id }) => customer_id.toString() === styleCustomer,
  );
  // A saved season stays available, even if it belongs to another customer
  if (
    style?.season &&
    style.customer_id.toString() === styleCustomer &&
    !customerSeasons.some(({ season_id }) => season_id === style.season_id)
  ) {
    customerSeasons.push(style.season);
  }

  const getListHint = (list) =>
    list?.length === 0 ? "Nothing to choose from. Reload the page to try again" : undefined;

  return (
    <FormDrawer
      wide
      formik={formik}
      title={isEditing ? "Edit style" : "Add style"}
      description={
        isEditing
          ? `${style.style_no} · ${style.style_name}`
          : "Operations and files can be added once it is saved."
      }
      icon={
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600"
        >
          <LuShirt size={18} />
        </span>
      }
      saveLabel="Save Style"
      saveError={saveError}
      progress={progress && { name: "images", savingText: "Saving the style", ...progress }}
      onClose={onClose}
    >
      <section>
        <h3 className="drawer-section mb-3">Style</h3>
        <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
          <FormField
            formik={formik}
            name="styleNo"
            label="Style number"
            hint="For example, ST-2023-001"
            data-autofocus
          />
          <FormField
            formik={formik}
            name="styleName"
            label="Style name"
            hint="For example, Trouser"
          />
          <div className="sm:col-span-2">
            <FormField
              as="textarea"
              rows={2}
              formik={formik}
              name="styleDescription"
              label="Description (optional)"
              aria-required={undefined}
            />
          </div>
        </div>
      </section>

      <section>
        <h3 className="drawer-section mb-3">Belongs to</h3>
        <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <FormField
              as="select"
              formik={formik}
              name="styleFactory"
              label="Factory"
              hint={getListHint(factories)}
            >
              <option value="">Select factory</option>
              {factories?.map(({ factory_id, factory_name }) => (
                <option key={factory_id} value={factory_id}>
                  {factory_name}
                </option>
              ))}
            </FormField>
          </div>
          <FormField
            as="select"
            formik={formik}
            name="styleCustomer"
            label="Customer"
            hint={getListHint(customers)}
            onChange={(event) =>
              // Seasons belong to a customer, so the chosen one no longer fits
              formik.setValues({
                ...formik.values,
                styleCustomer: event.target.value,
                styleSeason: "",
              })
            }
          >
            <option value="">Select customer</option>
            {customers?.map(({ customer_id, customer_name }) => (
              <option key={customer_id} value={customer_id}>
                {customer_name}
              </option>
            ))}
          </FormField>
          <FormField
            as="select"
            formik={formik}
            name="styleSeason"
            label="Season"
            disabled={!styleCustomer}
            hint={
              !styleCustomer
                ? "Choose a customer first"
                : seasons && !customerSeasons.length
                  ? "This customer has no seasons yet. Add one on the Season page"
                  : undefined
            }
          >
            <option value="">
              {styleCustomer && seasons && !customerSeasons.length
                ? "No seasons for this customer"
                : "Select season"}
            </option>
            {customerSeasons.map(({ season_id, season }) => (
              <option key={season_id} value={season_id}>
                {season}
              </option>
            ))}
          </FormField>
        </div>
      </section>

      <section>
        <h3 className="drawer-section mb-3">Images (optional)</h3>
        <div className="grid grid-cols-2 gap-4">
          <StyleImageField
            label="Front image"
            name="frontImage"
            value={formik.values.frontImage}
            onChange={(image) => formik.setFieldValue("frontImage", image)}
          />
          <StyleImageField
            label="Back image"
            name="backImage"
            value={formik.values.backImage}
            onChange={(image) => formik.setFieldValue("backImage", image)}
          />
        </div>
      </section>
    </FormDrawer>
  );
};

export default StyleDrawer;
