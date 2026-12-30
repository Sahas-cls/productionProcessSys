import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as yup from "yup";
import axios from "axios";
import { LuLoaderCircle } from "react-icons/lu";
import AuthLayout from "../../components/AuthLayout";
import ErrorNote from "../../components/ui/ErrorNote";
import FormField from "../../components/ui/FormField";
import PasswordInput from "../../components/ui/PasswordInput";
import { useUser } from "../../contexts/userContext";
import { toastSuccess } from "../../utils/dialogs";

const apiUrl = import.meta.env.VITE_API_URL;

const validationSchema = yup.object({
  userName: yup
    .string()
    .required("Enter your user name")
    .min(3, "Name should have at least 3 characters"),
  userPassword: yup
    .string()
    .required("Enter your password")
    .min(3, "Password must be at least 6 characters"),
});

const Login = () => {
  const { loginUser } = useUser();
  const navigate = useNavigate();
  const [loginError, setLoginError] = useState(null);

  const formik = useFormik({
    initialValues: { userName: "", userPassword: "", rememberMe: false },
    validationSchema,
    onSubmit: async (values) => {
      setLoginError(null);
      try {
        const { data } = await axios.post(`${apiUrl}/api/user/login`, values, {
          withCredentials: true,
        });
        toastSuccess("You are logged in");
        loginUser(data.user);
        localStorage.setItem("userName", data.user.userName);
        localStorage.setItem("userId", data.user.userId);
        navigate("/dashboard");
      } catch (error) {
        const response = error.response;
        if (response?.status === 422 && response.data?.errors) {
          formik.setErrors(
            Object.fromEntries(
              response.data.errors.map(({ field, message }) => [field, message]),
            ),
          );
          return;
        }
        console.error("Login failed:", error.message);
        setLoginError(
          !response
            ? "The server could not be reached. Check your connection and try again."
            : response.data?.message ||
                "Something went wrong. Please try again.",
        );
      }
    },
  });

  return (
    <AuthLayout
      title="Log in"
      text="Enter your user name and password to continue."
    >
      <form noValidate className="space-y-3" onSubmit={formik.handleSubmit}>
        <FormField
          autoFocus
          formik={formik}
          name="userName"
          label="User name"
          autoComplete="username"
        />
        <FormField
          as={PasswordInput}
          formik={formik}
          name="userPassword"
          label="Password"
          autoComplete="current-password"
        />
        {loginError && <ErrorNote>{loginError}</ErrorNote>}
        <button
          type="submit"
          className="btn btn-primary w-full"
          disabled={formik.isSubmitting}
        >
          {formik.isSubmitting && (
            <LuLoaderCircle size={16} className="animate-spin" />
          )}
          {formik.isSubmitting ? "Logging in..." : "Log in"}
        </button>
      </form>
      <p className="mt-6 text-sm text-gray-600">
        No account yet?{" "}
        <Link
          to="/user/registration"
          className="font-semibold text-blue-700 hover:underline"
        >
          Register
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
