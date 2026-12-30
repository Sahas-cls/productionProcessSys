import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as yup from "yup";
import axios from "axios";
import { MdPrecisionManufacturing } from "react-icons/md";
import { useSingleSave } from "../../hooks/useSingleSave";
import { alertNotAllowed, toastSuccess } from "../../utils/dialogs";
import { getChoices, getQrValue, getStatusLabel } from "../../utils/machines";
import PrintableQRCode from "../PrintableQRCode";
import FormDrawer from "../ui/FormDrawer";
import FormField from "../ui/FormField";

const apiUrl = import.meta.env.VITE_API_URL;
const STATUSES = ["active", "inactive"];

const validations = yup.object({
  machine_type: yup.string().required("Machine type is required"),
  machine_no: yup.string().required("Machine number is required"),
  machine_name: yup.string().required("Machine name is required"),
  machine_brand: yup.string().required("Machine brand is required"),
  machine_location: yup.string().required("Machine location is required"),
});

const toDateInput = (value) =>
  value ? new Date(value).toISOString().split("T")[0] : "";

// A free text field that suggests the values other machines already have
const SuggestField = ({ options, ...props }) => (
  <>
    <FormField {...props} list={`${props.name}-options`} />
    <datalist id={`${props.name}-options`}>
      {options.map(({ id, name }) => (
        <option key={id} value={name} />
      ))}
    </datalist>
  </>
);

// Adds a machine, or edits the one passed in
const MachineDrawer = ({ machine, machines, onClose, onSaved }) => {
  const navigate = useNavigate();
  const [saveError, setSaveError] = useState(null);
  const isEditing = Boolean(machine);
  // An imported machine has a status that the form can't give. Keep it.
  const statuses =
    machine?.machine_status && !STATUSES.includes(machine.machine_status)
      ? [machine.machine_status, ...STATUSES]
      : STATUSES;

  const handleSubmit = useSingleSave(async (values) => {
    setSaveError(null);
    // The database refuses an empty text as a date
    const data = {
      ...values,
      purchase_date: values.purchase_date || null,
      service_date: values.service_date || null,
      breakdown_date: values.breakdown_date || null,
      supplier: values.supplier || null,
    };
    try {
      if (isEditing) {
        await axios.put(
          `${apiUrl}/api/machine/editMachine/${machine.machine_id}`,
          { ...data, machine_id: machine.machine_id },
          { withCredentials: true },
        );
      } else {
        await axios.post(`${apiUrl}/api/machine/createMachine`, data, {
          withCredentials: true,
        });
      }
      toastSuccess(
        isEditing ? "Machine updated" : "Machine created",
        values.machine_no,
      );
      onSaved();
    } catch (error) {
      const res = error.response;
      console.error("Machine operation error:", error);
      if (res?.status === 400) {
        formik.setFieldError(
          res.data?.field || "machine_no",
          res.data?.message || "Check this value",
        );
      } else if (res?.status === 401) {
        await alertNotAllowed();
        navigate("/");
      } else {
        setSaveError(
          `The machine was not ${
            isEditing ? "updated" : "created"
          }. Check your connection and try again.`,
        );
      }
    }
  });

  const formik = useFormik({
    initialValues: {
      machine_type: machine?.machine_type ?? "",
      machine_no: machine?.machine_no ?? "",
      machine_name: machine?.machine_name ?? "",
      machine_brand: machine?.machine_brand ?? "",
      machine_location: machine?.machine_location ?? "",
      purchase_date: toDateInput(machine?.purchase_date),
      supplier: machine?.supplier ?? "",
      service_date: toDateInput(machine?.service_date),
      status: machine ? (machine.machine_status ?? "") : "active",
      breakdown_date: toDateInput(machine?.breakdown_date),
    },
    validationSchema: validations,
    onSubmit: handleSubmit,
  });
  const { values } = formik;
  const optional = { formik, "aria-required": false };

  return (
    <FormDrawer
      wide
      formik={formik}
      title={isEditing ? "Edit machine" : "Add machine"}
      description={
        isEditing
          ? machine.machine_no
          : "Its QR label is ready as soon as the number and name are filled in."
      }
      icon={
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600"
        >
          <MdPrecisionManufacturing size={19} />
        </span>
      }
      saveLabel="Save Machine"
      saveError={saveError}
      onClose={onClose}
    >
      <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
        <FormField
          formik={formik}
          name="machine_no"
          label="Machine number"
          hint={
            isEditing
              ? "The number can't be changed"
              : "Each number can be used once"
          }
          disabled={isEditing}
          data-autofocus={!isEditing || undefined}
        />
        <FormField
          formik={formik}
          name="machine_name"
          label="Machine name"
          data-autofocus={isEditing || undefined}
        />
        <SuggestField
          formik={formik}
          name="machine_type"
          label="Machine type"
          options={getChoices(machines, "machine_type")}
        />
        <SuggestField
          formik={formik}
          name="machine_brand"
          label="Brand"
          options={getChoices(machines, "machine_brand")}
        />
        <SuggestField
          formik={formik}
          name="machine_location"
          label="Location"
          options={getChoices(machines, "machine_location")}
        />
        <FormField {...optional} name="supplier" label="Supplier (optional)" />
        <FormField
          {...optional}
          name="purchase_date"
          label="Purchase date (optional)"
          type="date"
        />
        <FormField
          {...optional}
          name="service_date"
          label="Last service date (optional)"
          type="date"
        />
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-gray-700">
          Status
        </legend>
        <div className="flex flex-wrap gap-3">
          {statuses.map((status) => (
            <label
              key={status}
              className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-control px-3 text-sm hover:border-blue-600 has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50"
            >
              <input
                type="radio"
                name="status"
                value={status}
                checked={values.status === status}
                onChange={formik.handleChange}
                className="h-4 w-4 accent-blue-600"
              />
              {getStatusLabel(status)}
            </label>
          ))}
        </div>
      </fieldset>
      {values.status === "inactive" && (
        <FormField
          {...optional}
          name="breakdown_date"
          label="Date of breakdown (optional)"
          type="date"
        />
      )}

      <section>
        <h3 className="drawer-section mb-1">QR label</h3>
        <p className="mb-3 text-[13px] text-gray-600">
          It holds the number, name and status above. Save the machine before
          you print it.
        </p>
        {values.machine_no && values.machine_name ? (
          <PrintableQRCode
            value={getQrValue(values)}
            number={values.machine_no}
            name={values.machine_name}
          />
        ) : (
          <p className="rounded-xl border border-dashed border-gray-300 px-5 py-8 text-center text-[13px] text-gray-600">
            Fill in the number and name to see the label.
          </p>
        )}
      </section>
    </FormDrawer>
  );
};

export default MachineDrawer;
