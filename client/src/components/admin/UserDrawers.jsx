import { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { LuCheck } from "react-icons/lu";
import { useSingleSave } from "../../hooks/useSingleSave";
import { describeError } from "../../utils/apiError";
import { toastSuccess } from "../../utils/dialogs";
import ErrorNote from "../ui/ErrorNote";
import FormDrawer from "../ui/FormDrawer";
import FormField from "../ui/FormField";
import InitialsAvatar from "../ui/InitialsAvatar";
import PasswordInput from "../ui/PasswordInput";

const usersUrl = `${import.meta.env.VITE_API_URL}/api/user`;
const config = { withCredentials: true };

// Form about one user. save(values) sends it and returns the server's answer
const useUserForm = ({ initialValues, schema, save, success, onDone }) => {
  const [saveError, setSaveError] = useState(null);
  const handleSubmit = useSingleSave(async (values) => {
    setSaveError(null);
    try {
      const { data } = await save(values);
      toastSuccess(success, data.message);
      onDone();
    } catch (error) {
      console.error("User was not changed:", error.message);
      setSaveError(
        describeError(error, "The change was not saved. Please try again."),
      );
    }
  });
  const formik = useFormik({
    initialValues,
    validationSchema: schema,
    onSubmit: handleSubmit,
  });
  return { formik, saveError };
};

const describeUser = (user) => ({
  description: user.user_name,
  icon: <InitialsAvatar id={user.user_id} name={user.user_name ?? "?"} />,
});

const passwordSchema = Yup.object({
  password: Yup.string()
    .trim()
    .required("Enter a new password")
    .min(6, "Password must be at least 6 characters long"),
});

export const ResetPasswordDrawer = ({ user, onDone, onClose }) => {
  const { formik, saveError } = useUserForm({
    initialValues: { password: "" },
    schema: passwordSchema,
    save: ({ password }) =>
      axios.put(`${usersUrl}/resetPassword/${user.user_id}`, { password }, config),
    success: "Password reset",
    onDone,
  });
  return (
    <FormDrawer
      {...describeUser(user)}
      title="Reset password"
      formik={formik}
      saveLabel="Reset password"
      saveError={saveError}
      onClose={onClose}
    >
      <p className="text-sm text-gray-600">
        The old password stops working at once. Tell the user the new one
        yourself, because it is not sent to them.
      </p>
      <FormField
        data-autofocus
        as={PasswordInput}
        formik={formik}
        name="password"
        label="New password"
        hint="At least 6 characters"
        autoComplete="new-password"
      />
    </FormDrawer>
  );
};

const roleSchema = Yup.object({ roleId: Yup.string().required("Choose a role") });

// canAssign(role): whether the server lets this admin give out the role
export const ChangeRoleDrawer = ({ user, canAssign, onDone, onClose }) => {
  const [roles, setRoles] = useState(null);
  const [hasFailed, setHasFailed] = useState(false);
  const { formik, saveError } = useUserForm({
    initialValues: { roleId: String(user.user_category ?? "") },
    schema: roleSchema,
    save: ({ roleId }) =>
      axios.put(
        `${usersUrl}/changeRole/${user.user_id}`,
        { roleId: Number(roleId) },
        config,
      ),
    success: "Role changed",
    onDone,
  });

  useEffect(() => {
    axios
      .get(`${usersUrl}/categories`, config)
      .then(({ data }) => setRoles(data.data ?? []))
      .catch((error) => {
        console.error("Roles were not loaded:", error);
        setHasFailed(true);
      });
  }, []);

  return (
    <FormDrawer
      {...describeUser(user)}
      title="Change role"
      formik={formik}
      saveLabel="Save role"
      saveError={saveError}
      canSave={formik.dirty}
      onClose={onClose}
    >
      <p className="text-sm text-gray-600">
        The role decides what this user can change. It applies from their next
        login.
      </p>
      {hasFailed && (
        <ErrorNote>
          The roles could not be loaded. Close this panel and try again.
        </ErrorNote>
      )}
      {!roles && !hasFailed && <div className="skeleton h-32" />}
      <div role="radiogroup" aria-label="Role" className="space-y-2">
        {roles?.filter(canAssign).map(({ category_id, category_name }) => {
          const id = String(category_id);
          const isChosen = formik.values.roleId === id;
          return (
            <label
              key={id}
              className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm font-medium transition-colors duration-150 focus-within:ring-2 focus-within:ring-focus ${
                isChosen
                  ? "border-blue-600 bg-blue-50 text-blue-700"
                  : "border-gray-200 text-gray-900 hover:bg-gray-50"
              }`}
            >
              <input
                type="radio"
                name="roleId"
                value={id}
                checked={isChosen}
                className="sr-only"
                onChange={formik.handleChange}
              />
              <span className="flex-1">{category_name}</span>
              {id === String(user.user_category) && (
                <span className="text-xs font-normal text-gray-600">
                  Current role
                </span>
              )}
              {isChosen && <LuCheck size={16} />}
            </label>
          );
        })}
      </div>
    </FormDrawer>
  );
};
