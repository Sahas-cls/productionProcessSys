import { useEffect } from "react";
import { Link, useNavigate, useOutletContext, useParams, useSearchParams } from "react-router-dom";
import { LuFolderSearch } from "react-icons/lu";
import { useAuth } from "../../hooks/useAuth";
import { useCollection } from "../../hooks/useCollection";
import { FILE_SORTS, isOwnFile } from "../../utils/collections";
import { EmptyState, ErrorState } from "../ui/States";
import CollectionGallery from "./CollectionGallery";
import CollectionViewer from "./CollectionViewer";

const Skeleton = () => (
  <div role="status" aria-label="Loading collection" className="px-4 py-6 md:px-8">
    <div className="skeleton h-40 w-full rounded-xl" />
    <div className="style-grid mt-5">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="skeleton h-72 rounded-xl" />
      ))}
    </div>
  </div>
);

const Content = ({ kind, folderId }) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const setPageName = useOutletContext();
  const { user } = useAuth();
  const { collection, status, errorMessage, refresh, retry, removeFile } = useCollection(
    kind,
    folderId,
  );

  const path = `${kind.path}/${folderId}`;
  // The rest of the address stays, so the gallery is the same on the way back
  const getAddress = (mediaId) => {
    const next = new URLSearchParams(params);
    if (mediaId) next.set("media", mediaId);
    else next.delete("media");
    return next.size ? `${path}?${next}` : path;
  };
  const getLink = ({ id }) => getAddress(id);

  const mediaId = params.get("media");
  const { compare } = FILE_SORTS[params.get("sort")] ?? FILE_SORTS.newest;
  const items = [...(collection?.items ?? [])].sort(compare);
  const item = mediaId && items.find(({ id }) => String(id) === mediaId);

  const name = collection?.name;
  const itemName = item?.name;
  useEffect(() => {
    if (!name) return;
    setPageName(itemName ? { title: itemName, parent: { title: name, path } } : name);
    return () => setPageName(null);
  }, [name, itemName, path, setPageName]);

  const canDelete = (file) => isOwnFile(file, user);

  if (status === "loading") return <Skeleton />;
  if (status !== "ready") {
    return (
      <div className="px-4 py-6 md:px-8">
        {status === "missing" ? (
          <EmptyState
            icon={<LuFolderSearch size={22} />}
            title="Collection not found"
            text="It may have been deleted."
          >
            <Link to={kind.path} className="btn btn-primary">
              Go to {kind.title}
            </Link>
          </EmptyState>
        ) : (
          <ErrorState
            title="The collection could not be loaded"
            text={errorMessage}
            onRetry={retry}
          />
        )}
      </div>
    );
  }

  return item ? (
    <CollectionViewer
      collection={collection}
      items={items}
      item={item}
      path={getAddress()}
      getLink={getLink}
      canDelete={canDelete}
      onDelete={async () => {
        const position = items.indexOf(item);
        const neighbour = items[position + 1] ?? items[position - 1];
        if (await removeFile(item)) navigate(getAddress(neighbour?.id), { replace: true });
      }}
    />
  ) : (
    <CollectionGallery
      kind={kind}
      collection={collection}
      getLink={getLink}
      isFileMissing={Boolean(mediaId)}
      canDelete={canDelete}
      onRefresh={refresh}
      onDeleteFile={removeFile}
    />
  );
};

// One collection: its gallery, or the viewer when the address names a file
const CollectionPage = ({ kind }) => {
  const { folderId } = useParams();
  return <Content key={folderId} kind={kind} folderId={folderId} />;
};

export default CollectionPage;
