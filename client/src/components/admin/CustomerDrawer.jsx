import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as yup from "yup";
import axios from "axios";
import { LuUserPlus } from "react-icons/lu";
import useCustomerTypes from "../../hooks/useCustomerTypes";
import { useSingleSave } from "../../hooks/useSingleSave";
import { alertNotAllowed, toastSuccess } from "../../utils/dialogs";
import FormDrawer from "../ui/FormDrawer";
import FormField from "../ui/FormField";
import InitialsAvatar from "../ui/InitialsAvatar";

const customersUrl = `${import.meta.env.VITE_API_URL}/api/customers`;

const validationSchema = yup.object({
  customerType: yup.string().required("Customer type is required"),
  customerName: yup
    .string()
    .required("Customer name is required")
    .min(3, "Customer name must be at least 3 characters")
    .matches(/^[A-Za-z /]+$/, "Customer name should contain letters only"),
});

// Adds a customer, or edits the one passed in
const CustomerDrawer = ({ customer, onClose, onSaved }) => {
  const navigate = useNavigate();
  const { customerTypes, error: typesError, refresh } = useCustomerTypes();
  const [saveError, setSaveError] = useState(null);
  const isEditing = Boolean(customer);

  const handleSubmit = useSingleSave(async (values) => {
    setSaveError(null);
    try {
      if (isEditing) {
        await axios.put(
          `${customersUrl}/editCustomer/${customer.customer_id}`,
          values,
          { withCredentials: true },
        );
      } else {
        await axios.post(`${customersUrl}/createCustomer`, values, {
          withCredentials: true,
        });
      }
      toastSuccess(
        isEditing ? "Customer updated" : "Customer created",
        values.customerName,
      );
      onSaved();
    } catch (error) {
      const res = error.response;
      console.error("Customer operation error:", error);

      if (res?.status === 422 && res.data?.errors) {
        formik.setErrors(
          Object.fromEntries(
            res.data.errors.map(({ field, message }) => [field, message]),
          ),
        );
      } else if (res?.status === 401) {
        await alertNotAllowed();
        navigate("/");
      } else {
        setSaveError(
          (res?.status < 500 && res.data?.message) ||
            `The customer was not ${
              isEditing ? "updated" : "created"
            }. Check your connection and try again.`,
        );
      }
    }
  });

  const formik = useFormik({
    initialValues: {
      customerType: customer?.customer_type_id.toString() ?? "",
      customerName: customer?.customer_name ?? "",
    },
    validationSchema,
    onSubmit: handleSubmit,
  });

  return (
    <FormDrawer
      formik={formik}
      title={isEditing ? "Edit customer" : "Add customer"}
      description={
        isEditing ? customer.customer_name : "Seasons and styles can use it once saved."
      }
      icon={
        isEditing ? (
          <InitialsAvatar
            id={customer.customer_id}
            name={customer.customer_name}
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600"
          >
            <LuUserPlus size={18} />
          </span>
        )
      }
      saveLabel="Save Customer"
      saveError={saveError}
      onClose={onClose}
    >
      <div>
        <FormField
          as="select"
          formik={formik}
          name="customerType"
          label="Customer type"
          data-autofocus
        >
          <option value="">
            {customerTypes || typesError
              ? "Select customer type"
              : "Loading customer types..."}
          </option>
          {/* Keeps the saved type selected while the list loads */}
          {!customerTypes && customer?.type && (
            <option value={customer.customer_type_id}>
              {customer.type.customer_type}
            </option>
          )}
          {customerTypes?.map((type) => (
            <option key={type.customer_type_id} value={type.customer_type_id}>
              {type.customer_type}
            </option>
          ))}
        </FormField>
        {typesError && (
          <p role="alert" className="text-[13px] font-medium text-red-600">
            Customer types could not be loaded.{" "}
            <button
              type="button"
              className="rounded text-link underline"
              onClick={refresh}
            >
              Try again
            </button>
          </p>
        )}
      </div>
      <FormField
        formik={formik}
        name="customerName"
        label="Customer name"
        hint="At least 3 letters. Spaces and slashes are allowed"
      />
    </FormDrawer>
  );
};

export default CustomerDrawer;
