import { Link } from "react-router-dom";
import { LuEye, LuQrCode } from "react-icons/lu";
import RowActions from "../ui/RowActions";
import Tooltip from "../ui/Tooltip";
import { MachineStatus, MachineType } from "./MachineBadges";

// Below 1280 px the location moves under the brand, so the table fits
const COLUMNS = [
  { name: "Machine" },
  { name: "Type" },
  { name: "Brand" },
  { name: "Location", className: "hidden xl:table-cell" },
  { name: "Status" },
];
const cell = "px-2 py-2.5 xl:px-3";

const MachineTable = ({
  machines,
  canManage,
  deletingId,
  onQr,
  onEdit,
  onDelete,
}) => (
  <div className="card overflow-x-auto">
    <table className="w-full">
      <thead className="table-head">
        <tr>
          {COLUMNS.map(({ name, className = "" }) => (
            <th
              key={name}
              scope="col"
              className={`whitespace-nowrap px-2 py-2.5 text-left first:pl-5 xl:px-3 ${className}`}
            >
              {name}
            </th>
          ))}
          {canManage && (
            <th scope="col" className="py-2.5 pl-3 pr-5 text-right">
              Actions
            </th>
          )}
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-200">
        {machines.map((machine) => {
          const isDeleting = deletingId === machine.machine_id;
          return (
            <tr
              key={machine.machine_id}
              className={isDeleting ? "opacity-50" : undefined}
            >
              <td className={`${cell} min-w-40 !pl-5`}>
                <span className="block font-semibold text-gray-900 [overflow-wrap:anywhere]">
                  {machine.machine_no}
                </span>
                <span
                  className="line-clamp-2 text-gray-600 [overflow-wrap:anywhere]"
                  title={machine.machine_name}
                >
                  {machine.machine_name}
                </span>
              </td>
              <td className={`${cell} text-gray-700`}>
                <MachineType type={machine.machine_type} />
              </td>
              <td className={`${cell} text-gray-700`}>
                {machine.machine_brand || "N/A"}
                {/* Below xl, where the location has no column */}
                <span className="block text-gray-500 xl:hidden">
                  {machine.machine_location}
                </span>
              </td>
              <td className={`${cell} hidden text-gray-700 xl:table-cell`}>
                {machine.machine_location || "N/A"}
              </td>
              <td className={cell}>
                <MachineStatus status={machine.machine_status} />
              </td>
              {canManage && (
                <td className="py-2 pl-3 pr-4">
                  <RowActions
                    type="machine"
                    name={machine.machine_no}
                    disabled={isDeleting}
                    onEdit={() => onEdit(machine)}
                    onDelete={() => onDelete(machine)}
                  >
                    <Tooltip label="View details">
                      <Link
                        to="/view-machine"
                        state={machine}
                        className="icon-btn p-2"
                        aria-label={`View ${machine.machine_no}`}
                      >
                        <LuEye size={16} />
                      </Link>
                    </Tooltip>
                    <Tooltip label="QR label">
                      <button
                        type="button"
                        className="icon-btn p-2"
                        aria-label={`QR label of ${machine.machine_no}`}
                        disabled={isDeleting}
                        onClick={() => onQr(machine)}
                      >
                        <LuQrCode size={16} />
                      </button>
                    </Tooltip>
                  </RowActions>
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

export default MachineTable;
