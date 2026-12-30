import { Link } from "react-router-dom";
import { LuArrowRight, LuPencil, LuTrash2 } from "react-icons/lu";
import { plural } from "../../utils/collections";
import { formatDate } from "../../utils/format";
import ActionMenu from "../ui/ActionMenu";
import CollectionCover from "./CollectionCover";
import MediaCounts from "./MediaCounts";

// The whole card opens the collection. The menu lies above that area.
// matchCount: files that match the search
const CollectionCard = ({ collection, to, matchCount, onRename, onDelete }) => {
  const { name, updated } = collection;
  return (
    <li className="card group relative flex min-w-0 flex-col transition duration-200 focus-within:z-10 focus-within:border-blue-400 hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-raised has-[h2_a:focus-visible]:border-blue-600 has-[h2_a:focus-visible]:shadow-raised has-[h2_a:active]:translate-y-0 has-[h2_a:active]:border-blue-600 has-[h2_a:active]:shadow-card">
      <div className="relative overflow-hidden rounded-t-xl border-b border-gray-200">
        <CollectionCover collection={collection} />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-1">
          <h2 className="min-w-0 font-display text-lg font-bold leading-6 tracking-tight text-gray-900 [overflow-wrap:anywhere]">
            <Link
              to={to}
              title={name}
              className="line-clamp-2 transition-colors duration-150 after:absolute after:inset-0 after:rounded-xl focus-visible:ring-0 focus-visible:ring-offset-0 group-hover:text-blue-700"
            >
              {name}
            </Link>
          </h2>
          <div className="relative -mr-2 -mt-1 shrink-0">
            <ActionMenu
              label={`Actions for ${name}`}
              items={[
                { label: "Rename", icon: <LuPencil size={16} />, onSelect: onRename },
                {
                  label: "Delete",
                  icon: <LuTrash2 size={16} />,
                  danger: true,
                  onSelect: onDelete,
                },
              ]}
            />
          </div>
        </div>
        <p className="mt-0.5 min-h-5 text-gray-600">
          {updated && `Updated ${formatDate(updated)}`}
        </p>
        {matchCount > 0 && (
          <p className="mt-1 font-semibold text-blue-700">
            {plural(matchCount, "matching file")}
          </p>
        )}
        <div className="mt-auto pt-3">
          <MediaCounts collection={collection} />
        </div>
        <span aria-hidden="true" className="btn btn-tint card-action mt-3 min-h-11">
          Open collection
          <LuArrowRight size={15} />
        </span>
      </div>
    </li>
  );
};

export default CollectionCard;
