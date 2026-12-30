import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as yup from "yup";
import axios from "axios";
import { LuCalendarPlus, LuPlus, LuX } from "react-icons/lu";
import { useSingleSave } from "../../hooks/useSingleSave";
import { alertNotAllowed, toastSuccess } from "../../utils/dialogs";
import { getSeasonStyle } from "../../utils/seasons";
import FormDrawer from "../ui/FormDrawer";
import FormField from "../ui/FormField";

const seasonsUrl = `${import.meta.env.VITE_API_URL}/api/seasons`;

const seasonName = yup.string().trim().required("Season name is required");

const getSchema = (isEditing) =>
  yup.object({
    customer: yup.string().required("Customer is required"),
    seasons: yup.array().of(
      // The server only refuses shorter names when a season is edited
      isEditing
        ? seasonName.min(3, "Season name must be at least 3 characters")
        : seasonName,
    ),
  });

// Adds one or more seasons to a customer, or edits the season passed in.
// customerId: the customer to start with, if one was chosen.
const SeasonDrawer = ({ season, customerId, customers, onClose, onSaved }) => {
  const navigate = useNavigate();
  const [saveError, setSaveError] = useState(null);
  const isEditing = Boolean(season);
  const { icon: SeasonIcon, className } = getSeasonStyle(season?.season ?? "");

  const handleSubmit = useSingleSave(async ({ customer, seasons }) => {
    setSaveError(null);
    try {
      if (isEditing) {
        await axios.put(
          `${seasonsUrl}/editSeason/${season.season_id}`,
          {
            seasonId: season.season_id,
            customerId: season.customer_id,
            season: seasons[0],
          },
          { withCredentials: true },
        );
        toastSuccess("Season updated", seasons[0]);
      } else {
        await axios.post(
          `${seasonsUrl}/createSeason`,
          { customerId: customer, seasons },
          { withCredentials: true },
        );
        toastSuccess(
          seasons.length === 1
            ? "Season created"
            : `${seasons.length} seasons created`,
          seasons.join(", "),
        );
      }
      onSaved(Number(customer));
    } catch (error) {
      const res = error.response;
      console.error("Season operation error:", error);
      if (res?.status === 401) {
        await alertNotAllowed();
        navigate("/");
        return;
      }
      setSaveError(
        (res?.status < 500 &&
          (res.data?.errors?.map(({ message }) => message).join(". ") ||
            res.data?.message)) ||
          `The season was not ${
            isEditing ? "updated" : "created"
          }. Check your connection and try again.`,
      );
    }
  });

  const formik = useFormik({
    initialValues: {
      customer: (season?.customer_id ?? customerId ?? "").toString(),
      seasons: [season?.season ?? ""],
    },
    validationSchema: getSchema(isEditing),
    onSubmit: handleSubmit,
  });
  const { seasons } = formik.values;

  const removeSeason = (index) => {
    const withoutIndex = (list) => list?.filter((_, i) => i !== index);
    formik.setTouched({
      ...formik.touched,
      seasons: withoutIndex(formik.touched.seasons),
    });
    formik.setFieldValue("seasons", withoutIndex(seasons));
  };

  return (
    <FormDrawer
      formik={formik}
      title={isEditing ? "Edit season" : "Add season"}
      description={
        isEditing
          ? `${season.season} · ${season.customer?.customer_name || "N/A"}`
          : "Styles can use it once saved."
      }
      icon={
        <span
          aria-hidden="true"
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
            isEditing ? className : "bg-blue-50 text-blue-600"
          }`}
        >
          {isEditing ? <SeasonIcon size={18} /> : <LuCalendarPlus size={18} />}
        </span>
      }
      saveLabel={seasons.length > 1 ? "Save Seasons" : "Save Season"}
      saveError={saveError}
      onClose={onClose}
    >
      <FormField
        as="select"
        formik={formik}
        name="customer"
        label="Customer"
        // The server only changes the name, so another choice would be ignored
        disabled={isEditing}
        hint={
          isEditing
            ? "The customer can't be changed after a season is created"
            : undefined
        }
        data-autofocus={isEditing || customerId ? undefined : true}
      >
        <option value="">Select customer</option>
        {customers.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </FormField>

      {seasons.map((_, index) => (
        <div key={index} className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <FormField
              formik={formik}
              name={`seasons.${index}`}
              label={seasons.length > 1 ? `Season name ${index + 1}` : "Season name"}
              hint={index === 0 ? "For example, Summer 26" : undefined}
              data-autofocus={
                (index === 0 && (isEditing || customerId)) || undefined
              }
            />
          </div>
          {seasons.length > 1 && (
            <button
              type="button"
              className="icon-btn mt-8"
              aria-label={`Remove season name ${index + 1}`}
              onClick={() => removeSeason(index)}
            >
              <LuX size={18} />
            </button>
          )}
        </div>
      ))}

      {!isEditing && (
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => formik.setFieldValue("seasons", [...seasons, ""])}
        >
          <LuPlus size={16} />
          Add another season
        </button>
      )}
    </FormDrawer>
  );
};

export default SeasonDrawer;
