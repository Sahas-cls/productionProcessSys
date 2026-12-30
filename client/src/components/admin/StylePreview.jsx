import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  LuChevronRight,
  LuClipboardList,
  LuDownload,
  LuFileText,
  LuFolderOpen,
  LuMaximize2,
  LuPencil,
  LuShirt,
  LuTable2,
  LuTrash2,
} from "react-icons/lu";
import { formatDate, formatFileSize } from "../../utils/format";
import { getFileUrl, getStyleImages } from "../../utils/styles";
import Drawer from "../ui/Drawer";
import { FactoryBadge, SeasonBadge } from "./StyleBadges";
import StyleImage from "./StyleImage";

const apiUrl = import.meta.env.VITE_API_URL;

const Detail = ({ label, children }) => (
  <div className="min-w-0">
    <dt className="text-xs font-medium text-gray-500">{label}</dt>
    <dd className="mt-0.5 whitespace-pre-line text-sm text-gray-900 [overflow-wrap:anywhere]">
      {children || "N/A"}
    </dd>
  </div>
);

const RelatedLink = ({ icon, title, text, ...link }) => (
  <li>
    <Link
      {...link}
      className="flex items-center gap-3 rounded-lg border border-gray-200 px-3 py-2.5 transition-colors duration-150 hover:border-blue-400 hover:bg-blue-50"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-gray-900">
          {title}
        </span>
        <span className="block text-[13px] text-gray-600">{text}</span>
      </span>
      <LuChevronRight size={18} className="shrink-0 text-gray-500" />
    </Link>
  </li>
);

const StyleFiles = ({ styleId }) => {
  const [files, setFiles] = useState(null);
  const [hasError, setHasError] = useState(false);

  const load = useCallback(async () => {
    setHasError(false);
    try {
      const response = await axios.get(
        `${apiUrl}/api/subOperationMedia/getStyleTechPacks/${styleId}`,
        { withCredentials: true },
      );
      setFiles(response.data.data ?? []);
    } catch (error) {
      console.error("Error fetching style files:", error);
      setHasError(true);
    }
  }, [styleId]);

  useEffect(() => {
    load();
  }, [load]);

  if (hasError) {
    return (
      <p role="alert" className="text-sm text-gray-700">
        The files could not be loaded.{" "}
        <button
          type="button"
          className="font-semibold text-link hover:underline"
          onClick={load}
        >
          Try again
        </button>
      </p>
    );
  }
  if (!files) {
    return (
      <div role="status" aria-label="Loading files" className="skeleton h-14" />
    );
  }
  if (!files.length) {
    return <p className="text-sm text-gray-600">No files yet.</p>;
  }
  return (
    <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200">
      {files.map((file) => (
        <li key={file.so_tech_id} className="flex items-center gap-3 px-3 py-2.5">
          <LuFileText size={18} className="shrink-0 text-gray-500" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-gray-900" title={file.file_name}>
              {file.file_name}
            </p>
            <p className="text-[13px] text-gray-600">
              {formatFileSize(file.file_size)} · {formatDate(file.createdAt)}
            </p>
          </div>
          <a
            href={getFileUrl(file.tech_pack_url)}
            download={file.file_name}
            target="_blank"
            rel="noreferrer"
            aria-label={`Download ${file.file_name}`}
            title="Download"
            className="icon-btn p-2"
          >
            <LuDownload size={16} />
          </a>
        </li>
      ))}
    </ul>
  );
};

const plural = (count, noun) => `${count} ${noun}${count === 1 ? "" : "s"}`;

// Quick look at one style, with links to its bulletin, operations and files.
// counts: operations per style. Null while loading, undefined if unavailable.
const StylePreview = ({
  style,
  counts,
  canManage,
  onEnlarge,
  onEdit,
  onDelete,
  onClose,
}) => {
  const images = getStyleImages(style);
  const { mainOperationCount: main, subOperationCount: sub } = counts ?? {};
  const operations =
    main === undefined
      ? null
      : `${plural(main, "main operation")}, ${plural(sub, "sub-operation")}`;

  return (
    <Drawer
      wide
      title={style.style_no}
      description={style.style_name}
      icon={
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600"
        >
          <LuShirt size={18} />
        </span>
      }
      onClose={onClose}
      footer={
        canManage && (
          <>
            <button
              type="button"
              className="btn btn-secondary mr-auto !text-red-600"
              onClick={onDelete}
            >
              <LuTrash2 size={16} />
              Delete
            </button>
            <button type="button" className="btn btn-primary" onClick={onEdit}>
              <LuPencil size={16} />
              Edit Style
            </button>
          </>
        )
      }
    >
      {images.length === 0 ? (
        <div className="h-48 overflow-hidden rounded-xl border border-gray-200">
          <StyleImage images={images} />
        </div>
      ) : (
        <div
          className={`grid gap-3 ${images.length > 1 ? "sm:grid-cols-2" : ""}`}
        >
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              aria-label={`Enlarge the ${image.label.toLowerCase()} image`}
              className={`group relative overflow-hidden rounded-xl border border-gray-200 transition-colors duration-150 hover:border-blue-400 ${
                images.length > 1 ? "aspect-[4/3]" : "h-72"
              }`}
              onClick={() => onEnlarge(index)}
            >
              <StyleImage images={[image]} />
              <span className="absolute bottom-2 left-2 rounded-md bg-gray-900/80 px-2 py-0.5 text-xs font-medium text-white">
                {image.label}
              </span>
              <span className="absolute right-2 top-2 rounded-lg border border-gray-200 bg-white/95 p-2 text-gray-600 group-hover:text-blue-700">
                <LuMaximize2 size={15} />
              </span>
            </button>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <SeasonBadge season={style.season} />
        <FactoryBadge factory={style.factory} />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4">
        <Detail label="Factory">{style.factory?.factory_name}</Detail>
        <Detail label="Customer">{style.customer?.customer_name}</Detail>
        {style.po_number && (
          <Detail label="PO number">{style.po_number}</Detail>
        )}
        <Detail label="Added">{formatDate(style.createdAt)}</Detail>
        <div className="col-span-2">
          <Detail label="Description">{style.style_description?.trim()}</Detail>
        </div>
      </dl>

      <h3 className="drawer-section mb-3 mt-7">Related pages</h3>
      <ul className="space-y-2">
        {main !== 0 && (
          <>
            <RelatedLink
              icon={<LuTable2 size={18} />}
              title="Operation Bulletin"
              text={operations ?? "Workstations of this style"}
              to={`/bulletin/${style.style_id}`}
            />
            <RelatedLink
              icon={<LuClipboardList size={18} />}
              title="Operation Details"
              text="Machines, needles, threads and media"
              to="/operation-bulletin/operation-details"
              state={style.style_id}
            />
          </>
        )}
        <RelatedLink
          icon={<LuFolderOpen size={18} />}
          title="Layout Files"
          text="View and upload line layouts and tech packs"
          to={`/layout/${style.style_id}`}
          state={{ styleId: style.style_id, styleNo: style.style_no }}
        />
      </ul>
      {main === 0 && (
        <p className="mt-2 text-[13px] text-gray-600">
          No operations have been added to this style yet.
        </p>
      )}

      <h3 className="drawer-section mb-3 mt-7">Files</h3>
      <StyleFiles styleId={style.style_id} />
    </Drawer>
  );
};

export default StylePreview;
