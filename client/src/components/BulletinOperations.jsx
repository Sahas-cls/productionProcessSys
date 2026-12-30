import { Link } from "react-router-dom";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  LuGripVertical,
  LuImage,
  LuLoaderCircle,
  LuPlay,
  LuTrash2,
  LuUpload,
} from "react-icons/lu";
import { formatDate, formatSmv } from "../utils/format";
import OperationSection from "./operations/OperationSection";
import Tooltip from "./ui/Tooltip";

const MEDIA_TONES = {
  video: "border-blue-600 bg-blue-600 text-white hover:border-blue-700 hover:bg-blue-700",
  image: "border-cyan-200 bg-cyan-50 text-cyan-800 hover:border-cyan-700 hover:bg-cyan-100",
};

// Without files there is nothing to open, so it says so instead
const MediaLink = ({ noun, name, count, to, onLeave, icon }) => {
  const total = Number(count) || 0;
  if (!total) {
    return (
      <span className="inline-flex h-10 w-[72px] items-center justify-center whitespace-nowrap text-xs text-gray-500 sm:h-8">
        No {noun}
      </span>
    );
  }
  const label = `${total} ${noun}${total === 1 ? "" : "s"}`;
  return (
    <Link
      to={to}
      state={{ name }}
      title={noun === "video" ? `Watch ${label}` : `View ${label}`}
      aria-label={`${noun === "video" ? "Watch" : "View"} ${label} of ${name}`}
      onClick={onLeave}
      className={`inline-flex h-10 w-[72px] items-center justify-center gap-1.5 rounded-lg border text-[13px] font-semibold tabular-nums transition-colors duration-150 sm:h-8 ${MEDIA_TONES[noun]}`}
    >
      {icon}
      {total > 99 ? "99+" : total}
    </Link>
  );
};

const MediaActions = ({
  name,
  videoCount,
  imageCount,
  videosTo,
  imagesTo,
  onLeave,
  onUpload,
  onRemove,
}) => (
  <div className="flex items-center gap-1.5 sm:justify-end">
    {Number(videoCount) || Number(imageCount) ? (
      <>
        <MediaLink
          noun="video"
          name={name}
          count={videoCount}
          to={videosTo}
          onLeave={onLeave}
          icon={<LuPlay size={14} className="fill-current" />}
        />
        <MediaLink
          noun="image"
          name={name}
          count={imageCount}
          to={imagesTo}
          onLeave={onLeave}
          icon={<LuImage size={15} />}
        />
      </>
    ) : (
      <span className="inline-flex h-10 w-[150px] items-center justify-center rounded-lg border border-dashed border-gray-300 text-xs text-gray-600 sm:h-8">
        No reference media
      </span>
    )}
    {onUpload && (
      <Tooltip label="Upload media">
        <button
          type="button"
          aria-label={`Upload media for ${name}`}
          className="icon-btn p-2"
          onClick={onUpload}
        >
          <LuUpload size={16} />
        </button>
      </Tooltip>
    )}
    {onRemove && (
      <Tooltip label="Remove from workstation">
        <button
          type="button"
          aria-label={`Remove ${name} from the workstation`}
          className="icon-btn icon-btn-danger p-2"
          onClick={onRemove}
        >
          <LuTrash2 size={16} />
        </button>
      </Tooltip>
    )}
  </div>
);

// Phones show SMV and machine under the name instead of in their own columns.
// A table without room for a machine column, such as beside the navigator on a
// laptop, shows only the machine there.
// rows: [{ id, rowId, code, name, smv, machine, actions }]
// highlightedId: rowId of the row that the user just came from
export const OperationTable = ({ rows, hasCode, highlightedId }) => (
  <div className="[container-type:inline-size]">
    <table className="w-full">
      <thead className="table-head">
        <tr className="text-left">
          <th scope="col" className="hidden w-20 py-2.5 pl-5 pr-3 sm:table-cell">
            ID
          </th>
          {hasCode && (
            <th scope="col" className="hidden w-28 px-3 py-2.5 sm:table-cell">
              Code
            </th>
          )}
          <th scope="col" className="px-4 py-2.5 sm:px-3">
            Operation
          </th>
          <th
            scope="col"
            className="hidden w-20 px-3 py-2.5 text-right sm:table-cell"
          >
            SMV
          </th>
          <th scope="col" className="hidden w-36 py-2.5 pl-6 pr-3 [@container(min-width:760px)]:table-cell [@container(min-width:960px)]:w-60">
            Machine type
          </th>
          <th
            scope="col"
            className="hidden w-56 py-2.5 pl-3 pr-4 text-right sm:table-cell"
          >
            Media
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-200">
        {rows.map(({ key, id, rowId, code, name, smv, machine, actions }) => (
          <tr
            key={key ?? id}
            id={rowId}
            className={rowId && rowId === highlightedId ? "bg-blue-100" : ""}
          >
            <td className="hidden py-1.5 pl-5 pr-3 tabular-nums text-gray-600 sm:table-cell">
              {id}
            </td>
            {hasCode && (
              <td className="hidden px-3 py-2 text-gray-700 [overflow-wrap:anywhere] sm:table-cell">
                {code || "N/A"}
              </td>
            )}
            <td className="px-4 py-3 text-sm font-medium text-gray-900 [overflow-wrap:anywhere] sm:px-3 sm:py-1.5">
              {name || "N/A"}
              <div className="mt-0.5 text-xs font-normal text-gray-600 sm:hidden">
                {[`ID ${id}`, hasCode && code, `SMV ${formatSmv(smv)}`, machine]
                  .filter(Boolean)
                  .join(" · ")}
              </div>
              {machine && (
                <div className="mt-0.5 hidden text-xs font-normal text-gray-600 sm:block [@container(min-width:760px)]:hidden">
                  {machine}
                </div>
              )}
              <div className="mt-2 sm:hidden">
                <MediaActions name={name} {...actions} />
              </div>
            </td>
            <td className="hidden px-3 py-1.5 text-right text-sm font-semibold tabular-nums text-gray-900 sm:table-cell">
              {formatSmv(smv)}
            </td>
            <td className="hidden py-1.5 pl-6 pr-3 text-gray-700 [@container(min-width:760px)]:table-cell">
              {machine || "N/A"}
            </td>
            <td className="hidden py-1.5 pl-3 pr-4 sm:table-cell">
              <MediaActions name={name} {...actions} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// Section that can be dragged to another place. The other props are those of
// OperationSection
export const SortableCard = ({ id, title, canReorder, ...section }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: String(id), disabled: !canReorder });

  return (
    <OperationSection
      kind="main"
      {...section}
      id={`mo-${id}`}
      title={title}
      innerRef={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
      }}
      handle={
        canReorder && (
          <button
            type="button"
            className="icon-btn cursor-grab touch-none active:cursor-grabbing"
            title="Drag to reorder"
            {...attributes}
            {...listeners}
            aria-label={`Reorder ${title}`}
          >
            <LuGripVertical size={16} />
          </button>
        )
      }
    />
  );
};

const getBadge = (shown, total, noun) =>
  `${shown === total ? "" : `${shown} of `}${total} ${noun}${total === 1 ? "" : "s"}`;

export const OperationCard = ({ workstation, rows, highlightedId, ...card }) => {
  const count = workstation.subOperations.length;
  return (
    <SortableCard
      {...card}
      id={workstation.workstation_id}
      kind={workstation.operation_type_id === 1 ? "main" : "helper"}
      title={workstation.operation_name || "Not assigned"}
      subtitle={[`ID ${workstation.operation_id}`, formatDate(workstation.createdAt)]
        .filter(Boolean)
        .join(" · ")}
      badge={getBadge(rows.length, count, "sub-operation")}
    >
      {rows.length ? (
        <OperationTable rows={rows} highlightedId={highlightedId} />
      ) : (
        <p className="px-5 py-6 text-gray-600">No sub-operations assigned</p>
      )}
    </SortableCard>
  );
};

export const HelperOperations = ({ rows, total, highlightedId, ...section }) => (
  <OperationSection
    {...section}
    kind="helper"
    title="Helper operations"
    badge={getBadge(rows.length, total, "operation")}
  >
    <OperationTable rows={rows} hasCode highlightedId={highlightedId} />
  </OperationSection>
);

// What follows the pointer while a card is dragged
export const DragPreview = ({ children }) => (
  <div className="card flex items-center gap-2 border-blue-500 px-4 py-3 shadow-raised">
    <LuGripVertical size={16} className="text-gray-500" />
    <p className="section-title">{children}</p>
  </div>
);

export const UnsavedOrderBar = ({ isSaving, onReset, onSave }) => (
  <div
    role="status"
    className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-md animate-pop-in items-center gap-2 rounded-xl border border-glass-line/80 bg-white/90 p-3 shadow-raised backdrop-blur-xl"
  >
    <p className="mr-auto pl-1 text-[13px] font-medium text-gray-900">
      Order not saved
    </p>
    <button
      type="button"
      className="btn btn-secondary"
      disabled={isSaving}
      onClick={onReset}
    >
      Reset
    </button>
    <button
      type="button"
      className="btn btn-primary"
      disabled={isSaving}
      onClick={onSave}
    >
      {isSaving && <LuLoaderCircle size={16} className="animate-spin" />}
      {isSaving ? "Saving" : "Save order"}
    </button>
  </div>
);

export const CardsLoading = () => (
  <div
    role="status"
    aria-label="Loading"
    className="space-y-4 px-4 py-6 md:px-8"
  >
    <div className="skeleton h-7 w-56" />
    <div className="skeleton h-9 w-72" />
    {[1, 2, 3].map((item) => (
      <div key={item} className="card space-y-4 p-5">
        <div className="skeleton h-4 w-1/3" />
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-5/6" />
      </div>
    ))}
  </div>
);
