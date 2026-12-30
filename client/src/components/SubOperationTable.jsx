import { Fragment, useState } from "react";
import { LuChevronRight, LuRuler } from "react-icons/lu";
import { formatSmv } from "../utils/format";
import SubOperationDetails from "./operations/SubOperationDetails";
import RowActions from "./ui/RowActions";
import Tooltip from "./ui/Tooltip";

// Sub-operations of one main operation. A row opens to show its machine,
// needles and threads.
// highlightedId: row that the user just came from or searched for
// onLeave: called with the row whose videos or images are opened
const SubOperationTable = ({
  styleId,
  subOperations,
  highlightedId,
  canEdit,
  deletingId,
  onTechnicalData,
  onEdit,
  onDelete,
  onLeave,
}) => {
  const [openIds, setOpenIds] = useState(() => new Set());
  const toggle = (id) => {
    const next = new Set(openIds);
    if (!next.delete(id)) next.add(id);
    setOpenIds(next);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="table-head">
          <tr className="text-left">
            <th scope="col" className="hidden w-20 py-2.5 pl-5 pr-3 sm:table-cell">
              Number
            </th>
            <th scope="col" className="px-3 py-2.5">
              Sub-operation
            </th>
            <th scope="col" className="w-20 px-3 py-2.5 text-right">
              SMV
            </th>
            <th scope="col" className="hidden w-40 py-2.5 pl-6 pr-3 md:table-cell">
              Machine type
            </th>
            {canEdit && (
              <th scope="col" className="w-32 py-2.5 pl-1 pr-3 text-right sm:w-36 sm:pl-3 sm:pr-5">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {subOperations.map((subOp) => {
            const id = subOp.sub_operation_id;
            const isOpen = openIds.has(id);
            return (
              <Fragment key={id}>
                <tr
                  id={`subop-${id}`}
                  className={`transition-colors duration-500 ${
                    String(highlightedId) === String(id) ? "bg-blue-100" : ""
                  } ${deletingId === id ? "opacity-50" : ""}`}
                >
                  <td className="hidden py-2 pl-5 pr-3 tabular-nums sm:table-cell text-gray-700 [overflow-wrap:anywhere]">
                    {subOp.sub_operation_number || "N/A"}
                  </td>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      className="flex w-full items-start gap-1.5 rounded text-left text-sm font-medium text-gray-900 hover:text-blue-700"
                      onClick={() => toggle(id)}
                    >
                      <LuChevronRight
                        size={16}
                        className={`mt-0.5 shrink-0 text-gray-500 transition-transform duration-150 ${
                          isOpen ? "rotate-90" : ""
                        }`}
                      />
                      <span className="min-w-0 [overflow-wrap:anywhere]">
                        {subOp.sub_operation_name || "N/A"}
                        <span className="block text-xs font-normal text-gray-600">
                          {subOp.sub_operation_number && (
                            <span className="sm:hidden">
                              No. {subOp.sub_operation_number} ·{" "}
                            </span>
                          )}
                          ID {id}
                          <span className="md:hidden">
                            {subOp.machine_type && ` · ${subOp.machine_type}`}
                          </span>
                        </span>
                      </span>
                    </button>
                  </td>
                  <td className="px-3 py-2 text-right text-sm font-semibold tabular-nums text-gray-900">
                    {formatSmv(subOp.smv)}
                  </td>
                  <td className="hidden py-2 pl-6 pr-3 text-gray-700 md:table-cell">
                    {subOp.machine_type || "N/A"}
                  </td>
                  {canEdit && (
                    <td className="py-2 pl-1 pr-3 sm:pl-3 sm:pr-5">
                      <RowActions
                        type="sub-operation"
                        name={subOp.sub_operation_name}
                        disabled={deletingId === id}
                        onEdit={() => onEdit(subOp)}
                        onDelete={() => onDelete(subOp)}
                      >
                        <Tooltip label="Technical data">
                          <button
                            type="button"
                            className="icon-btn p-2"
                            aria-label={`Technical data of ${subOp.sub_operation_name}`}
                            onClick={() => onTechnicalData(subOp)}
                          >
                            <LuRuler size={16} />
                          </button>
                        </Tooltip>
                      </RowActions>
                    </td>
                  )}
                </tr>
                {isOpen && (
                  <tr>
                    <td colSpan={canEdit ? 5 : 4} className="p-0">
                      <SubOperationDetails
                        subOp={subOp}
                        styleId={styleId}
                        onTechnicalData={
                          canEdit ? () => onTechnicalData(subOp) : undefined
                        }
                        onLeave={() => onLeave(subOp)}
                      />
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default SubOperationTable;
