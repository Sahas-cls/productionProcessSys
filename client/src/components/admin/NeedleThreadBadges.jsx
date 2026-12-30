import { getCategory } from "../../utils/needleThread";

const badge =
  "inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold";

// Category of a needle type. Every page shows a category in the same colour
export const NeedleCategoryBadge = ({ category }) => {
  if (!category) return <span className="text-gray-500">N/A</span>;
  const { label, className } = getCategory(category);
  return <span className={`${badge} capitalize ${className}`}>{label}</span>;
};

export const ThreadStatusBadge = ({ isActive }) => (
  <span
    className={`${badge} ${
      isActive ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-700"
    }`}
  >
    {isActive ? "Active" : "Inactive"}
  </span>
);
