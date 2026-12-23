import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { LuGripVertical, LuImage, LuPlay, LuTrash2, LuUpload } from "react-icons/lu";
import { formatDate } from "../utils/format";

const MediaButton = ({ label, count, onClick, children }) => (
  <button
    type="button"
    title={label}
    aria-label={`${label}, ${count || 0}`}
    onClick={onClick}
    className="inline-flex h-8 min-w-[52px] items-center justify-center gap-1.5 rounded-md border border-gray-200 bg-white px-2 text-xs font-medium tabular-nums text-gray-700 transition-colors duration-150 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
  >
    {children}
    {count > 99 ? "99+" : count || 0}
  </button>
);

const RowActions = ({ videoCount, imageCount, onVideos, onImages, onUpload, onDelete }) => (
  <div className="flex items-center gap-1.5 sm:justify-end">
    <MediaButton label="Watch videos" count={videoCount} onClick={onVideos}>
      <LuPlay size={14} />
    </MediaButton>
    <MediaButton label="View images" count={imageCount} onClick={onImages}>
      <LuImage size={14} />
    </MediaButton>
    {onUpload && (
      <button
        type="button"
        title="Upload media"
        aria-label="Upload media"
        className="icon-btn"
        onClick={onUpload}
      >
        <LuUpload size={16} />
      </button>
    )}
    {onDelete && (
      <button
        type="button"
        title="Delete"
        aria-label="Delete"
        className="icon-btn icon-btn-danger"
        onClick={onDelete}
      >
        <LuTrash2 size={16} />
      </button>
    )}
  </div>
);

// Phones show SMV and machine under the name instead of in their own columns
const OperationTable = ({ rows, hasCode }) => (
  <table className="w-full">
    <thead className="table-head">
      <tr className="text-left">
        <th className="hidden w-24 px-5 py-2.5 sm:table-cell">ID</th>
        {hasCode && <th className="hidden w-32 px-3 py-2.5 sm:table-cell">Code</th>}
        <th className="px-4 py-2.5 sm:px-3">Operation</th>
        <th className="hidden w-24 px-3 py-2.5 text-right sm:table-cell">SMV</th>
        <th className="hidden w-44 px-3 py-2.5 sm:table-cell sm:pl-8">Machine type</th>
        <th className="hidden w-56 px-5 py-2.5 text-right sm:table-cell">Media</th>
      </tr>
    </thead>
    <tbody className="divide-y divide-gray-100">
      {rows.map((row) => (
        <tr key={row.id}>
          <td className="hidden px-5 py-2.5 tabular-nums text-gray-500 sm:table-cell">
            {row.id}
          </td>
          {hasCode && (
            <td className="hidden px-3 py-2.5 text-gray-700 sm:table-cell">{row.code}</td>
          )}
          <td className="px-4 py-3 font-medium text-gray-900 sm:px-3 sm:py-2.5">
            {row.name || "N/A"}
            <div className="mt-0.5 text-xs font-normal text-gray-500 sm:hidden">
              {[`ID ${row.id}`, hasCode && row.code, `SMV ${row.smv || "0.00"}`, row.machine]
                .filter(Boolean)
                .join(" · ")}
            </div>
            <div className="mt-2 sm:hidden">
              <RowActions {...row.actions} />
            </div>
          </td>
          <td className="hidden px-3 py-2.5 text-right tabular-nums text-gray-700 sm:table-cell">
            {row.smv || "0.00"}
          </td>
          <td className="hidden px-3 py-2.5 text-gray-700 sm:table-cell sm:pl-8">
            {row.machine || "N/A"}
          </td>
          <td className="hidden px-5 py-2.5 sm:table-cell">
            <RowActions {...row.actions} />
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);

export const OperationCard = ({ workstation, rows, canReorder }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({
      id: workstation.workstation_id.toString(),
      disabled: !canReorder,
    });
  const count = workstation.subOperations.length;

  return (
    <section
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
      }}
      className="card"
    >
      {/* Stays visible while scrolling through a long operation */}
      <header className="sticky top-[72px] z-[2] flex items-center gap-2 rounded-t-xl border-b border-gray-200 bg-white px-3 py-3">
        {canReorder && (
          <button
            type="button"
            className="icon-btn cursor-grab touch-none active:cursor-grabbing"
            title="Drag to reorder"
            {...attributes}
            {...listeners}
            aria-label={`Reorder ${workstation.operation_name}`}
          >
            <LuGripVertical size={16} />
          </button>
        )}
        <div className="min-w-0 flex-1 px-1">
          <h2 className="section-title break-words">
            {workstation.operation_name || "Not assigned"}
          </h2>
          <p className="text-xs text-gray-500">
            {[`ID ${workstation.operation_id}`, formatDate(workstation.createdAt)]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <span className="badge shrink-0">
          {count} {count === 1 ? "sub-operation" : "sub-operations"}
        </span>
      </header>
      {rows.length ? (
        <OperationTable rows={rows} />
      ) : (
        <p className="px-5 py-6 text-gray-500">No sub-operations assigned</p>
      )}
    </section>
  );
};

export const HelperOperations = ({ rows }) => (
  <section className="mt-8">
    <h2 className="mb-3 text-base font-semibold text-gray-900">Helper operations</h2>
    <div className="card overflow-hidden">
      <OperationTable rows={rows} hasCode />
    </div>
  </section>
);
