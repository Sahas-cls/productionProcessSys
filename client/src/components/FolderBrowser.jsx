import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  LuFolder,
  LuFolderPlus,
  LuPencil,
  LuSearch,
  LuTrash2,
  LuUpload,
} from "react-icons/lu";
import PageHeader from "./PageHeader";
import UploadDialog from "./UploadDialog";
import ActionMenu from "./ui/ActionMenu";
import SearchInput from "./ui/SearchInput";
import { EmptyState, ErrorState, SkeletonGrid } from "./ui/States";
import { authConfig } from "../data/folderKinds";
import {
  confirmDelete,
  promptName,
  toastError,
  toastSuccess,
} from "../utils/dialogs";
import { formatDate, getErrorMessage } from "../utils/format";

const byName = (a, b) =>
  (a.folder_name ?? "").localeCompare(b.folder_name ?? "", undefined, {
    numeric: true,
  });
const byDate = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);
const SORTS = {
  newest: byDate,
  oldest: (a, b) => byDate(b, a),
  name: byName,
};

const FolderCard = ({ folder, path, onRename, onDelete }) => {
  const details = [
    folder.media_count > 0 &&
      `${folder.media_count} ${folder.media_count === 1 ? "file" : "files"}`,
    formatDate(folder.createdAt),
    folder.creator?.username,
  ].filter(Boolean);

  return (
    <div className="card relative flex items-center gap-3 p-4 transition duration-150 focus-within:z-10 hover:border-gray-300 hover:shadow-raised">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
        <LuFolder size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <Link
          to={`${path}/${folder.folder_id}`}
          title={folder.folder_name}
          className="block truncate text-sm font-medium text-gray-900 after:absolute after:inset-0 after:rounded-xl"
        >
          {folder.folder_name}
        </Link>
        <p className="mt-0.5 truncate text-xs text-gray-500">
          {details.join(" · ")}
        </p>
      </div>
      <div className="relative">
        <ActionMenu
          label={`Actions for ${folder.folder_name}`}
          items={[
            {
              label: "Rename",
              icon: <LuPencil size={16} />,
              onSelect: onRename,
            },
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
  );
};

const FolderBrowser = ({ kind }) => {
  const [folders, setFolders] = useState([]);
  const [status, setStatus] = useState("loading");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const fetchFolders = useCallback(async () => {
    try {
      const response = await axios.get(kind.listFolders, authConfig());
      setFolders(response.data.data ?? []);
      setStatus("ready");
    } catch (error) {
      console.error("Error fetching folders:", error);
      setStatus("error");
    }
  }, [kind]);

  useEffect(() => {
    fetchFolders();
  }, [fetchFolders]);

  const visibleFolders = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return folders
      .filter(
        (folder) =>
          folder.folder_name?.toLowerCase().includes(keyword) ||
          folder.creator?.username?.toLowerCase().includes(keyword),
      )
      .sort(SORTS[sort]);
  }, [folders, search, sort]);

  const handleCreate = async () => {
    const name = await promptName({
      title: "New folder",
      confirmText: "Create folder",
      onSubmit: async (folderName) => {
        try {
          await axios.post(
            kind.createFolder,
            { folderName },
            { withCredentials: true },
          );
        } catch (error) {
          return getErrorMessage(error, "The folder could not be created.");
        }
      },
    });
    if (!name) return;
    toastSuccess("Folder created", name);
    fetchFolders();
  };

  const handleRename = async (folder) => {
    const name = await promptName({
      title: "Rename folder",
      value: folder.folder_name,
      confirmText: "Save name",
      onSubmit: async (folderName) => {
        try {
          await axios.patch(
            kind.renameFolder(folder.folder_id),
            { folderName },
            { withCredentials: true },
          );
        } catch (error) {
          return getErrorMessage(error, "The folder could not be renamed.");
        }
      },
    });
    if (!name) return;
    toastSuccess("Folder renamed", name);
    fetchFolders();
  };

  const handleDelete = async (folder) => {
    const isConfirmed = await confirmDelete(
      "Delete this folder?",
      `"${folder.folder_name}" will be deleted. This can't be undone. Folders that still contain files can't be deleted.`,
    );
    if (!isConfirmed) return;
    try {
      await axios.delete(kind.deleteFolder(folder.folder_id), {
        withCredentials: true,
      });
      toastSuccess("Folder deleted", folder.folder_name);
      fetchFolders();
    } catch (error) {
      toastError("Folder not deleted", getErrorMessage(error));
    }
  };

  return (
    <div className="px-4 py-6 md:px-8">
      <PageHeader title={kind.title} intro={kind.intro}>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleCreate}
        >
          <LuFolderPlus size={16} />
          New folder
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setIsUploadOpen(true)}
        >
          <LuUpload size={16} />
          Upload
        </button>
      </PageHeader>

      <div className="mb-4 mt-6 flex flex-wrap items-center gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search folders"
        />
        <select
          aria-label="Sort folders"
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          className="form-input !w-auto"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="name">Name A to Z</option>
        </select>
        {status === "ready" && (
          <p aria-live="polite" className="ml-auto text-[13px] text-gray-500">
            {visibleFolders.length}{" "}
            {visibleFolders.length === 1 ? "folder" : "folders"}
          </p>
        )}
      </div>

      {status === "loading" && <SkeletonGrid />}
      {status === "error" && (
        <ErrorState
          title="Folders could not be loaded"
          text="Check your connection and try again."
          onRetry={() => {
            setStatus("loading");
            fetchFolders();
          }}
        />
      )}
      {status === "ready" && visibleFolders.length > 0 && (
        <div className="folder-grid">
          {visibleFolders.map((folder) => (
            <FolderCard
              key={folder.folder_id}
              folder={folder}
              path={kind.path}
              onRename={() => handleRename(folder)}
              onDelete={() => handleDelete(folder)}
            />
          ))}
        </div>
      )}
      {status === "ready" &&
        visibleFolders.length === 0 &&
        (search.trim() ? (
          <EmptyState
            icon={<LuSearch size={22} />}
            title="No matching folders"
            text={`Nothing matches "${search.trim()}".`}
          >
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setSearch("")}
            >
              Clear search
            </button>
          </EmptyState>
        ) : (
          <EmptyState
            icon={<LuFolder size={22} />}
            title="No folders yet"
            text="Create a folder first, then add photos and videos to it."
          >
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleCreate}
            >
              <LuFolderPlus size={16} />
              New folder
            </button>
          </EmptyState>
        ))}

      {isUploadOpen && (
        <UploadDialog
          kind={kind}
          folders={[...folders].sort(byName)}
          onUploaded={fetchFolders}
          onClose={() => setIsUploadOpen(false)}
        />
      )}
    </div>
  );
};

export default FolderBrowser;
