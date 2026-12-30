import { useState } from "react";
import {
  LuDownload,
  LuExternalLink,
  LuFile,
  LuFileSpreadsheet,
  LuFileText,
  LuFiles,
  LuTrash2,
  LuUpload,
} from "react-icons/lu";
import { useAuth } from "../../hooks/useAuth";
import { useMediaList } from "../../hooks/useMediaList";
import useStyles from "../../hooks/useStyles";
import { formatDate, formatFileSize } from "../../utils/format";
import { downloadFile } from "../../utils/styles";
import StyleOverview from "../operations/StyleOverview";
import BackLink from "../ui/BackLink";
import { EmptyState, ErrorState, SkeletonRows } from "../ui/States";
import MediaUploadDialog from "./MediaUploadDialog";

const getIcon = (name) => {
  if (/\.(xlsx?|csv|ods)$/i.test(name)) return LuFileSpreadsheet;
  return /\.(pdf|docx?|txt)$/i.test(name) ? LuFileText : LuFile;
};

const FileRow = ({ item, onDelete }) => {
  const Icon = getIcon(item.name);
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 transition-colors duration-150 hover:bg-gray-50 focus-within:bg-blue-50">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-600">
        <Icon size={20} />
      </span>
      <div className="min-w-0 flex-1 basis-48">
        <p className="font-semibold text-gray-900 [overflow-wrap:anywhere]">
          {item.name}
        </p>
        <p className="mt-0.5 text-gray-600">
          {[formatFileSize(item.size), formatDate(item.date)]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>
      <div className="flex items-center gap-1.5">
        <a
          href={item.url}
          target="_blank"
          rel="noreferrer"
          className="btn btn-secondary btn-sm"
        >
          <LuExternalLink size={14} />
          Open
        </a>
        <button
          type="button"
          className="btn btn-tint btn-sm"
          onClick={() => downloadFile(item)}
        >
          <LuDownload size={14} />
          Download
        </button>
        {onDelete && (
          <button
            type="button"
            className="icon-btn icon-btn-danger"
            title="Delete"
            aria-label={`Delete ${item.name}`}
            onClick={onDelete}
          >
            <LuTrash2 size={16} />
          </button>
        )}
      </div>
    </li>
  );
};

// Page with the layout files (tech packs) of a style
// style: what is known of it before the list of styles is loaded
const TechPackList = ({ styleId, style, backTo, canUpload }) => {
  const { user } = useAuth();
  const { items, status, retry, refresh, remove } = useMediaList(
    "techPacks",
    styleId,
  );
  const { stylesList, error: stylesError } = useStyles();
  const [isUploading, setIsUploading] = useState(false);
  // Undefined while loading, null if the list has no such style
  const details =
    stylesList?.find(({ style_id }) => String(style_id) === String(styleId)) ??
    (stylesList || stylesError ? null : undefined);
  const known = { ...details, ...style };
  const styleNo = known.style_no;
  const canDelete = ["Admin", "SuperAdmin"].includes(user?.userRole);
  const uploadButton = canUpload && (
    <button
      type="button"
      className="btn btn-primary"
      onClick={() => setIsUploading(true)}
    >
      <LuUpload size={16} />
      Upload layout
    </button>
  );

  return (
    <div className="px-4 py-6 md:px-8">
      <BackLink to={backTo} />
      {!styleNo && details === undefined ? (
        <div className="skeleton h-40 rounded-xl" />
      ) : (
        <StyleOverview
          style={known}
          details={details}
          metrics={[
            ["Layout files", status === "ready" ? items.length : "–", "indigo"],
          ]}
        >
          {uploadButton}
        </StyleOverview>
      )}

      <h2 className="section-title mt-6">Layout files</h2>
      <div className="card mt-3 overflow-hidden">
        {status === "loading" && <SkeletonRows label="Loading files" />}
        {status === "error" && (
          <ErrorState
            title="Files could not be loaded"
            text="Check your connection and try again."
            onRetry={retry}
          />
        )}
        {status === "ready" && items.length === 0 && (
          <EmptyState
            icon={<LuFiles size={22} />}
            title="No layout files yet"
            text="Upload the Excel file of the line layout or tech pack for this style."
          />
        )}
        {status === "ready" && items.length > 0 && (
          <ul className="divide-y divide-gray-200">
            {items.map((item) => (
              <FileRow
                key={item.id}
                item={item}
                onDelete={
                  canDelete
                    ? () => remove(item, "Delete this file?")
                    : undefined
                }
              />
            ))}
          </ul>
        )}
      </div>

      {isUploading && (
        <MediaUploadDialog
          title="Upload layout"
          target={{ styleId, styleNo }}
          types={["techpack"]}
          onUploaded={refresh}
          onClose={() => setIsUploading(false)}
        />
      )}
    </div>
  );
};

export default TechPackList;
