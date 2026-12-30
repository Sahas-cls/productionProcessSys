// Select for one filter of a list. It is coloured while the filter is active.
const FilterSelect = ({
  label,
  all,
  value,
  options,
  onChange,
  className = "xl:w-56",
}) => (
  <select
    aria-label={label}
    value={value}
    title={options.find(({ id }) => id === value)?.name}
    onChange={(event) => onChange(event.target.value)}
    className={`form-input min-w-0 flex-1 sm:w-40 sm:flex-none lg:w-44 ${className} ${
      value ? "!border-blue-600 !bg-blue-50 font-semibold !text-blue-700" : ""
    }`}
  >
    <option value="">{all}</option>
    {options.map(({ id, name }) => (
      <option key={id} value={id}>
        {name}
      </option>
    ))}
  </select>
);

export default FilterSelect;
