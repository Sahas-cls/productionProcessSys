import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import { LuImages, LuUpload } from "react-icons/lu";
import { useAddressParams } from "../../hooks/useAddressParams";
import { useFolderActions } from "../../hooks/useFolderActions";
import { useScrollReturn } from "../../hooks/useScrollReturn";
import UploadDialog from "../UploadDialog";
import BackLink from "../ui/BackLink";
import ErrorNote from "../ui/ErrorNote";
import { EmptyState } from "../ui/States";
import CollectionOverview from "./CollectionOverview";
import MediaGallery from "./MediaGallery";

// Files of a collection. The search, type and order are kept in the address.
// getLink(item): address of the viewer for it. isFileMissing: the address asks
// for a file that is not in the collection
const CollectionGallery = ({
  kind,
  collection,
  getLink,
  isFileMissing,
  canDelete,
  onRefresh,
  onDeleteFile,
}) => {
  const navigate = useNavigate();
  const [params, change] = useAddressParams();
  // null when closed, otherwise the files dropped on the page
  const [uploadFiles, setUploadFiles] = useState(null);
  const actions = useFolderActions(kind, onRefresh);
  useScrollReturn(true);

  const { items, name, folder } = collection;
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    noClick: true,
    noKeyboard: true,
    disabled: uploadFiles !== null,
    onDrop: (accepted, refused) =>
      setUploadFiles([...accepted, ...refused.map(({ file }) => file)]),
  });

  return (
    <div
      {...getRootProps()}
      className="relative min-h-[calc(100vh-72px)] px-4 py-5 md:px-8"
    >
      <input {...getInputProps()} />
      {isDragActive && (
        <div className="pointer-events-none fixed inset-3 z-40 flex items-center justify-center rounded-xl border-2 border-dashed border-blue-500 bg-blue-50/90">
          <p className="flex items-center gap-2 text-sm font-medium text-blue-700">
            <LuUpload size={18} />
            Drop to upload to {name}
          </p>
        </div>
      )}

      <BackLink to={kind.path} />
      <CollectionOverview
        title={kind.title}
        collection={collection}
        onUpload={() => setUploadFiles([])}
        onRename={() => actions.rename(folder)}
        onDelete={async () => {
          if (await actions.remove(folder)) navigate(kind.path, { replace: true });
        }}
      />
      {isFileMissing && (
        <div className="mt-4">
          <ErrorNote>This file is no longer in the collection.</ErrorNote>
        </div>
      )}

      {items.length > 0 && (
        <MediaGallery
          items={items}
          params={params}
          change={change}
          getLink={getLink}
          canDelete={canDelete}
          onDelete={onDeleteFile}
        />
      )}
      {items.length === 0 && (
        <div className="mt-5">
          <EmptyState
            icon={<LuImages size={22} />}
            title="This collection is empty"
            text="Drop photos and videos here, or use the button to choose them."
          >
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setUploadFiles([])}
            >
              <LuUpload size={16} />
              Choose files
            </button>
          </EmptyState>
        </div>
      )}

      {uploadFiles && (
        <UploadDialog
          kind={kind}
          folderId={collection.id}
          folderName={name}
          initialFiles={uploadFiles}
          onUploaded={onRefresh}
          onClose={() => setUploadFiles(null)}
        />
      )}
    </div>
  );
};

export default CollectionGallery;
