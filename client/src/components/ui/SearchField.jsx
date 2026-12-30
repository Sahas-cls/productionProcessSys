import { getIn } from "formik";
import SearchSelect from "./SearchSelect";

// SearchSelect with its label, hint and error, for a Formik form
const SearchField = ({ formik, name, label, hint, onPick, ...props }) => {
  const error = getIn(formik.touched, name) && getIn(formik.errors, name);
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1.5 block text-sm font-medium text-gray-700"
      >
        {label}
      </label>
      <SearchSelect
        id={name}
        value={getIn(formik.values, name) ?? ""}
        className={error ? "!border-red-600" : ""}
        aria-invalid={Boolean(error)}
        aria-describedby={`${name}-help`}
        onChange={(value, option) => {
          formik.setFieldValue(name, value);
          onPick?.(option);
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

export default SearchField;
