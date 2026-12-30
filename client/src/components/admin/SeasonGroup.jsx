import { Fragment } from "react";
import { LuChevronDown, LuPencil, LuPlus, LuTrash2 } from "react-icons/lu";
import { getSeasonStyle } from "../../utils/seasons";
import ActionMenu from "../ui/ActionMenu";
import InitialsAvatar from "../ui/InitialsAvatar";

const SeasonTile = ({ season, canManage, isDeleting, onEdit, onDelete }) => {
  const { icon: Icon, className } = getSeasonStyle(season.season);
  return (
    <li
      className={`flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 transition-shadow duration-150 hover:shadow-raised ${
        isDeleting ? "pointer-events-none opacity-50" : ""
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${className}`}
      >
        <Icon size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="break-words text-sm font-semibold text-gray-900">
          {/* Lets "Spring/Summer 26" wrap after the slash */}
          {season.season.split(/(?<=\/)/).map((part, index) => (
            <Fragment key={index}>
              {part}
              <wbr />
            </Fragment>
          ))}
        </p>
        <p className="text-xs tabular-nums text-gray-500">
          ID {season.season_id}
        </p>
      </div>
      {canManage && (
        <ActionMenu
          label={`Actions for ${season.season}, ID ${season.season_id}`}
          items={[
            { label: "Edit", icon: <LuPencil size={16} />, onSelect: onEdit },
            {
              label: "Delete",
              icon: <LuTrash2 size={16} />,
              danger: true,
              onSelect: onDelete,
            },
          ]}
        />
      )}
    </li>
  );
};

// One customer with its seasons. group: see groupSeasons in utils/seasons.js
const SeasonGroup = ({
  group,
  isOpen,
  canManage,
  deletingId,
  onToggle,
  onAdd,
  onEdit,
  onDelete,
}) => {
  const { id, name, seasons, total } = group;
  const count = `${total} ${total === 1 ? "season" : "seasons"}`;
  return (
    <section aria-labelledby={`customer-${id}`} className="card">
      <div className="flex items-center gap-2 py-2.5 pl-2.5 pr-4">
        <h2 id={`customer-${id}`} className="min-w-0 flex-1">
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={`seasons-${id}`}
            className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-gray-50"
            onClick={onToggle}
          >
            <LuChevronDown
              size={18}
              aria-hidden="true"
              className={`shrink-0 text-gray-500 transition-transform duration-150 ${
                isOpen ? "" : "-rotate-90"
              }`}
            />
            <InitialsAvatar id={id} name={name} />
            <span className="min-w-0">
              <span className="block break-words text-[15px] font-semibold text-gray-900">
                {name}
              </span>
              <span className="block text-gray-600">
                {seasons.length < total ? `${seasons.length} of ${count}` : count}
              </span>
            </span>
          </button>
        </h2>
        {canManage && (
          <button
            type="button"
            className="btn btn-tint btn-sm shrink-0"
            aria-label={`Add season for ${name}`}
            onClick={onAdd}
          >
            <LuPlus size={16} />
            Add Season
          </button>
        )}
      </div>

      <div
        id={`seasons-${id}`}
        hidden={!isOpen}
        className="border-t border-gray-200 p-4"
      >
        {seasons.length > 0 ? (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-3">
            {seasons.map((season) => (
              <SeasonTile
                key={season.season_id}
                season={season}
                canManage={canManage}
                isDeleting={deletingId === season.season_id}
                onEdit={() => onEdit(season)}
                onDelete={() => onDelete(season, name)}
              />
            ))}
          </ul>
        ) : (
          <p className="text-gray-600">No seasons yet.</p>
        )}
      </div>
    </section>
  );
};

export default SeasonGroup;
