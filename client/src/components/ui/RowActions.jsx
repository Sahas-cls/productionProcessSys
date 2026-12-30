import { LuPencil, LuTrash2 } from "react-icons/lu";
import Tooltip from "./Tooltip";

// Edit and Delete for one table row. `children` holds actions that come first.
// type: what the row is, such as "factory". name: which one it is.
const RowActions = ({ type, name, disabled, onEdit, onDelete, children }) => (
  <div className="flex items-center justify-end gap-1.5">
    {children}
    <Tooltip label={`Edit ${type}`}>
      <button
        type="button"
        className="icon-btn p-2"
        aria-label={`Edit ${name}`}
        disabled={disabled}
        onClick={onEdit}
      >
        <LuPencil size={16} />
      </button>
    </Tooltip>
    <Tooltip label={`Delete ${type}`}>
      <button
        type="button"
        className="icon-btn icon-btn-danger p-2"
        aria-label={`Delete ${name}`}
        disabled={disabled}
        onClick={onDelete}
      >
        <LuTrash2 size={16} />
      </button>
    </Tooltip>
  </div>
);

export default RowActions;
