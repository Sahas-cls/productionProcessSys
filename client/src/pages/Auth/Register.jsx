import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as yup from "yup";
import axios from "axios";
import { LuCircleCheck, LuLoaderCircle } from "react-icons/lu";
import AuthLayout from "../../components/AuthLayout";
import ErrorNote from "../../components/ui/ErrorNote";
import FormField from "../../components/ui/FormField";
import PasswordInput from "../../components/ui/PasswordInput";
import useDepartments from "../../hooks/useDepartments";
import useFactory from "../../hooks/useFactories";
import useUserCategory from "../../hooks/useUserCategory";
import { toastSuccess } from "../../utils/dialogs";

const apiUrl = import.meta.env.VITE_API_URL;

const validationSchema = yup.object({
  userName: yup
    .string()
    .required("Enter a user name")
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must be 20 characters or less"),
  userEmail: yup
    .string()
    .required("Enter your email address")
    .email("Enter a valid email address"),
  userFactory: yup.string().required("Choose your factory"),
  userDepartment: yup.string().required("Choose your department"),
  userPassword: yup
    .string()
    .required("Enter a password")
    .min(2, "Password must be at least 6 characters"),
  confirmPassword: yup
    .string()
    .required("Enter the password again")
    .oneOf([yup.ref("userPassword"), null], "The passwords are not the same"),
  userCategory: yup.string().required("Choose a user category"),
});

const Register = () => {
  const navigate = useNavigate();
  const { factories, loading: factoriesLoading } = useFactory();
  const { userCategories } = useUserCategory();
  const [isRegistered, setIsRegistered] = useState(false);
  const [registerError, setRegisterError] = useState(null);

  const formik = useFormik({
    initialValues: {
      userName: "",
      userEmail: "",
      userFactory: "",
      userDepartment: "",
      userPassword: "",
      confirmPassword: "",
      userCategory: "",
    },
    validationSchema,
    onSubmit: async (values) => {
      setRegisterError(null);
      try {
        await axios.post(`${apiUrl}/api/user/register`, values);
        setIsRegistered(true);
        toastSuccess("Your account was created");
        formik.resetForm();
        setTimeout(() => navigate(-1), 3000);
      } catch (error) {
        const response = error.response;
        console.error("Registration failed:", error.message);
        if (response?.status === 422 && response.data?.errors) {
          formik.setErrors(
            Object.fromEntries(
              response.data.errors.map(({ field, message }) => [field, message]),
            ),
          );
          return;
        }
        setRegisterError(
          !response
            ? "The server could not be reached. Check your connection and try again."
            : response.data?.message ||
                "Something went wrong. Please try again.",
        );
      }
    },
  });

  const { userFactory } = formik.values;
  const {
    data: departments,
    loading: departmentsLoading,
    error: departmentsError,
  } = useDepartments(userFactory || 0);

  return (
    <AuthLayout
      wide
      title="Create your account"
      text="Choose the factory and department that you work in."
    >
      <form
        noValidate
        className="grid gap-x-5 gap-y-2 sm:grid-cols-2"
        onSubmit={formik.handleSubmit}
      >
        <FormField
          formik={formik}
          name="userName"
          label="User name"
          hint="3 to 20 characters"
          autoComplete="username"
        />
        <FormField
          formik={formik}
          name="userEmail"
          label="Email"
          type="email"
          autoComplete="email"
        />
        <FormField
          as="select"
          formik={formik}
          name="userFactory"
          label="Factory"
          onChange={(event) =>
            // A department belongs to one factory
            formik.setValues((values) => ({
              ...values,
              userFactory: event.target.value,
              userDepartment: "",
            }))
          }
        >
          <option value="">
            {factoriesLoading ? "Loading..." : "Select a factory"}
          </option>
          {factories.map(({ factory_id, factory_name }) => (
            <option key={factory_id} value={factory_id}>
              {factory_name}
            </option>
          ))}
        </FormField>
        <FormField
          as="select"
          formik={formik}
          name="userDepartment"
          label="Department"
          disabled={!userFactory || departmentsLoading}
          hint={
            !userFactory
              ? "Choose a factory first"
              : departmentsError ||
                (!departmentsLoading && !departments.length
                  ? "This factory has no departments yet"
                  : undefined)
          }
        >
          <option value="">
            {departmentsLoading ? "Loading..." : "Select a department"}
          </option>
          {departments.map(({ department_id, department_name }) => (
            <option key={department_id} value={department_id}>
              {department_name}
            </option>
          ))}
        </FormField>
        <div className="sm:col-span-2">
          <FormField
            as="select"
            formik={formik}
            name="userCategory"
            label="User category"
          >
            <option value="">Select a user category</option>
            {userCategories
              // Admin roles are only given out in Manage Users
              .filter(
                ({ category_name }) =>
                  !category_name.toLowerCase().includes("admin"),
              )
              .map(({ category_id, category_name }) => (
                <option key={category_id} value={category_id}>
                  {category_name}
                </option>
              ))}
          </FormField>
        </div>
        <FormField
          as={PasswordInput}
          formik={formik}
          name="userPassword"
          label="Password"
          hint="At least 6 characters"
          autoComplete="new-password"
        />
        <FormField
          as={PasswordInput}
          formik={formik}
          name="confirmPassword"
          label="Confirm password"
          autoComplete="new-password"
        />
        <div className="space-y-3 sm:col-span-2">
          {registerError && <ErrorNote>{registerError}</ErrorNote>}
          {isRegistered && (
            <p
              role="status"
              className="flex gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-[13px] text-gray-800"
            >
              <LuCircleCheck size={18} className="shrink-0 text-green-600" />
              Your account was created. You can log in now.
            </p>
          )}
          <button
            type="submit"
            className="btn btn-primary w-full"
            disabled={formik.isSubmitting || isRegistered}
          >
            {formik.isSubmitting && (
              <LuLoaderCircle size={16} className="animate-spin" />
            )}
            {formik.isSubmitting ? "Creating your account..." : "Register"}
          </button>
        </div>
      </form>
      <p className="mt-6 text-sm text-gray-600">
        Already have an account?{" "}
        <Link to="/" className="font-semibold text-blue-700 hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Register;
