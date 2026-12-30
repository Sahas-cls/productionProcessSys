import { LuPencil, LuTrash2, LuUpload } from "react-icons/lu";
import { formatDate, formatFileSize } from "../../utils/format";
import ActionMenu from "../ui/ActionMenu";
import CollectionCover from "./CollectionCover";
import MediaCounts from "./MediaCounts";

const Fact = ({ label, children }) => (
  <div className="min-w-0">
    <dt className="text-xs text-gray-600">{label}</dt>
    <dd className="font-medium text-gray-900">{children}</dd>
  </div>
);

// Heading of the page of one collection
const CollectionOverview = ({ title, collection, onUpload, onRename, onDelete }) => {
  const { name, items, created, updated } = collection;
  const size = items.reduce((total, item) => total + item.size, 0);
  return (
    <section className="card flex flex-col gap-4 p-4 sm:flex-row sm:gap-5">
      <div className="hidden w-48 shrink-0 self-start overflow-hidden rounded-lg border border-gray-200 sm:block">
        <CollectionCover collection={collection} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 basis-48">
            <p className="eyebrow">{title}</p>
            <h1 className="mt-0.5 font-display text-2xl font-bold leading-8 tracking-tight text-gray-900 [overflow-wrap:anywhere]">
              {name}
            </h1>
          </div>
          <div className="flex items-center gap-1">
            <button type="button" className="btn btn-primary" onClick={onUpload}>
              <LuUpload size={16} />
              Upload
            </button>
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
        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <dl className="flex flex-wrap gap-x-8 gap-y-2">
            <Fact label="Last updated">{formatDate(updated)}</Fact>
            <Fact label="Created">{formatDate(created)}</Fact>
            {size > 0 && <Fact label="Total size">{formatFileSize(size)}</Fact>}
          </dl>
          <div className="text-sm">
            <MediaCounts collection={collection} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default CollectionOverview;
