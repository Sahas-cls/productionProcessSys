import { getIn } from "formik";

// A labelled input for a Formik form, with its hint or error underneath.
// as="select" takes <option> children.
const FormField = ({ formik, name, label, hint, as: Control = "input", ...props }) => {
  const error = getIn(formik.touched, name) && getIn(formik.errors, name);
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1.5 block text-sm font-medium text-gray-700"
      >
        {label}
      </label>
      <Control
        id={name}
        type={Control === "input" ? "text" : undefined}
        autoComplete="off"
        className={`form-input ${error ? "!border-red-600" : ""}`}
        aria-required="true"
        aria-invalid={Boolean(error)}
        aria-describedby={`${name}-help`}
        {...formik.getFieldProps(name)}
        onBlur={(event) => {
          // An untouched field shows no error until the form is saved
          if (event.target.value !== getIn(formik.initialValues, name)) {
            formik.handleBlur(event);
          }
        }}
        {...props}
      />
      <p
        id={`${name}-help`}
        role={error ? "alert" : undefined}
        className={`mt-1.5 text-[13px] ${
          error ? "font-medium text-red-600" : "text-gray-500"
        }`}
      >
        {error || hint}
      </p>
    </div>
  );
};

export default FormField;
