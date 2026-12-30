import { LuLayoutGrid, LuTable2 } from "react-icons/lu";

const VIEWS = [
  { id: "grid", label: "Grid", icon: <LuLayoutGrid size={15} /> },
  { id: "table", label: "Table", icon: <LuTable2 size={15} /> },
];

// Switches a list between cards and a table. See hooks/useStoredView
const ViewSwitch = ({ view, onChange }) => (
  <div className="tabs" role="group" aria-label="View">
    {VIEWS.map(({ id, label, icon }) => (
      <button
        key={id}
        type="button"
        aria-pressed={view === id}
        className={`tab flex items-center gap-1.5 ${
          view === id ? "tab-active bg-white shadow-card" : ""
        }`}
        onClick={() => onChange(id)}
      >
        {icon}
        {label}
      </button>
    ))}
  </div>
);

export default ViewSwitch;
