import { useState } from "react";
import { Link } from "react-router-dom";
import {
  LuArrowRight,
  LuClock3,
  LuFolder,
  LuFolderPlus,
  LuImages,
  LuLightbulb,
  LuSearch,
  LuUpload,
} from "react-icons/lu";
import { useAddressParams } from "../../hooks/useAddressParams";
import { useAuth } from "../../hooks/useAuth";
import { useCollections } from "../../hooks/useCollections";
import { useFolderActions } from "../../hooks/useFolderActions";
import { useScrollReturn } from "../../hooks/useScrollReturn";
import {
  COLLECTION_SORTS,
  FILE_SORTS,
  isMatch,
  isOwnFile,
  plural,
} from "../../utils/collections";
import { deleteCollectionFile } from "../../utils/deleteCollectionFile";
import PageHeader from "../PageHeader";
import UploadDialog from "../UploadDialog";
import SearchInput from "../ui/SearchInput";
import { EmptyState, ErrorState } from "../ui/States";
import AllMedia from "./AllMedia";
import CollectionCard from "./CollectionCard";
import MediaTile from "./MediaTile";
import SectionHeading from "./SectionHeading";

const MAX_TILES = 6;

const SkeletonCards = () => (
  <div role="status" aria-label="Loading collections" className="style-grid mt-4">
    {Array.from({ length: 8 }, (_, index) => (
      <div key={index} className="card overflow-hidden">
        <div className="skeleton aspect-[16/10] rounded-none" />
        <div className="space-y-3 p-4">
          <div className="skeleton h-5 w-3/4" />
          <div className="skeleton h-10 w-full" />
        </div>
      </div>
    ))}
  </div>
);

// Files that could not be read must not look like empty collections
const FilesNotice = ({ isSessionOver, onRetry }) => (
  <div
    role="alert"
    className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900"
  >
    {isSessionOver
      ? "Your session has ended. Log in again to see the files."
      : "The files of some collections could not be read, so their counts are missing."}
    {isSessionOver ? (
      <Link to="/" className="btn btn-secondary btn-sm">
        Log in
      </Link>
    ) : (
      <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
        Try again
      </button>
    )}
  </div>
);

// The newest files, or those that match the search. Six at most, in one row
const MediaRow = ({ items, isSearch, allLink, getLink }) => (
  <section aria-labelledby="media-row" className="mt-6">
    <SectionHeading
      id="media-row"
      icon={isSearch ? <LuImages size={18} /> : <LuClock3 size={18} />}
      tone="indigo"
      title={isSearch ? "Matching media" : "Recently shared"}
      count={isSearch ? plural(items.length, "file") : undefined}
    >
      {items.length > 0 && (
        <Link
          to={allLink}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-blue-700 transition-colors duration-150 hover:bg-blue-100 active:bg-blue-200"
        >
          View all
          <span className="sr-only">{isSearch ? "matching media" : "shared media"}</span>
          <LuArrowRight size={15} />
        </Link>
      )}
    </SectionHeading>
    {items.length > 0 ? (
      // The padding leaves room for the focus ring
      <ul className="-mx-1 mt-2 grid auto-cols-[minmax(10.5rem,15rem)] grid-flow-col justify-start gap-3 overflow-x-auto p-1 pb-2">
        {items.slice(0, MAX_TILES).map((item) => (
          <MediaTile key={item.id} item={item} to={getLink(item)} />
        ))}
      </ul>
    ) : (
      <p className="mt-3 text-sm text-gray-600">No file name or description matches.</p>
    )}
  </section>
);

// Start page of a kind of collections. The search looks through collections and
// files, and shows both. The order is that of the collections
const Overview = ({ kind, data, actions, media, params, change, getLink }) => {
  const { collections, status, isSessionOver, refresh, retry } = data;
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const isReady = status === "ready";
  useScrollReturn(isReady);

  const search = params.get("q") ?? "";
  const sort = params.get("sort") in COLLECTION_SORTS ? params.get("sort") : "updated";
  const keyword = search.trim().toLowerCase();
  const matchingMedia = media.filter((item) => isMatch(item, keyword));
  const matches = collections
    .map((collection) => ({
      collection,
      matchCount: keyword
        ? matchingMedia.filter(({ folderId }) => folderId === collection.id).length
        : 0,
    }))
    .filter(({ collection, matchCount }) => matchCount || isMatch(collection, keyword))
    .sort((a, b) => COLLECTION_SORTS[sort].compare(a.collection, b.collection));
  const isCounting = collections.some(({ items }) => items === undefined);
  const hasFailed = collections.some(({ items }) => items === null);
  const hasMediaRow = isReady && !isCounting && (keyword ? !hasFailed || media.length : media.length);

  const newButton = (className) => (
    <button type="button" className={`btn ${className}`} onClick={actions.create}>
      <LuFolderPlus size={16} />
      New collection
    </button>
  );

  return (
    <div className="px-4 py-6 md:px-8">
      <PageHeader title={kind.title} intro={kind.intro}>
        {newButton("btn-secondary")}
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setIsUploadOpen(true)}
        >
          <LuUpload size={16} />
          Upload
        </button>
      </PageHeader>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div className="w-full sm:w-auto sm:[&>div]:w-96">
          <SearchInput
            value={search}
            onChange={(q) => change({ q })}
            placeholder="Search collections and media"
          />
        </div>
        <select
          aria-label="Sort collections"
          value={sort}
          onChange={(event) => change({ sort: event.target.value })}
          className="form-input !w-auto"
        >
          {Object.entries(COLLECTION_SORTS).map(([id, { label }]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        {keyword && (
          <p className="text-sm text-gray-600">
            Searches collection names, file names and descriptions
          </p>
        )}
      </div>

      {isReady && hasFailed && !isCounting && (
        <FilesNotice isSessionOver={isSessionOver} onRetry={retry} />
      )}

      {hasMediaRow ? (
        <MediaRow
          items={keyword ? matchingMedia : media}
          isSearch={Boolean(keyword)}
          allLink={`${kind.path}?${new URLSearchParams({
            view: "media",
            ...(keyword && { q: search.trim() }),
          })}`}
          getLink={getLink}
        />
      ) : null}

      <section
        aria-labelledby="collections"
        className={`mt-6 ${hasMediaRow ? "border-t border-gray-300 pt-6" : ""}`}
      >
        <SectionHeading
          id="collections"
          icon={<LuLightbulb size={18} />}
          tone="amber"
          title={keyword ? "Matching collections" : kind.collectionsTitle}
          count={
            isReady
              ? keyword
                ? `${matches.length} of ${collections.length}`
                : plural(collections.length, "collection")
              : undefined
          }
        />

        {status === "loading" && <SkeletonCards />}
        {status === "error" && (
          <div className="mt-4">
            <ErrorState
              title="Collections could not be loaded"
              text="Check your connection and try again."
              onRetry={retry}
            />
          </div>
        )}
        {isReady && matches.length > 0 && (
          <ul className="style-grid mt-4">
            {matches.map(({ collection, matchCount }) => (
              <CollectionCard
                key={collection.id}
                collection={collection}
                matchCount={matchCount}
                // Opens on the files that were found
                to={`${kind.path}/${collection.id}${
                  matchCount ? `?${new URLSearchParams({ q: search.trim() })}` : ""
                }`}
                onRename={() => actions.rename(collection.folder)}
                onDelete={() => actions.remove(collection.folder)}
              />
            ))}
          </ul>
        )}
        {isReady && matches.length === 0 && (
          <div className="mt-4">
            {keyword ? (
              <EmptyState
                icon={<LuSearch size={22} />}
                title={isCounting ? "Still searching the files" : "No matching collections"}
                text={`No collection or file ${isCounting ? "so far " : ""}matches "${search.trim()}".`}
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => change({ q: "" })}
                >
                  Clear search
                </button>
              </EmptyState>
            ) : (
              <EmptyState
                icon={<LuFolder size={22} />}
                title="No collections yet"
                text="Create a collection first, then add photos and videos to it."
              >
                {newButton("btn-primary")}
              </EmptyState>
            )}
          </div>
        )}
      </section>

      {isUploadOpen && (
        <UploadDialog
          kind={kind}
          folders={[...collections]
            .sort(COLLECTION_SORTS.name.compare)
            .map(({ folder }) => folder)}
          onUploaded={refresh}
          onClose={() => setIsUploadOpen(false)}
        />
      )}
    </div>
  );
};

// All collections of a kind, or all their files when the address asks for them
const CollectionBrowser = ({ kind }) => {
  const data = useCollections(kind);
  const actions = useFolderActions(kind, data.refresh);
  const { user } = useAuth();
  const [params, change] = useAddressParams();

  const media = data.collections
    .flatMap(({ name, items }) =>
      (items ?? []).map((item) => ({ ...item, collectionName: name })),
    )
    .sort(FILE_SORTS.newest.compare);
  const getLink = ({ folderId, id }) => `${kind.path}/${folderId}?media=${id}`;

  // Until all files are there, and when some can't be read, the overview shows why
  const isComplete =
    data.status === "ready" && data.collections.every(({ items }) => items);
  return params.get("view") === "media" && isComplete ? (
    <AllMedia
      kind={kind}
      items={media}
      params={params}
      change={change}
      getLink={getLink}
      canDelete={(item) => isOwnFile(item, user)}
      onDelete={async (item) => {
        if (await deleteCollectionFile(kind, item)) data.refresh();
      }}
    />
  ) : (
    <Overview
      kind={kind}
      data={data}
      actions={actions}
      media={media}
      params={params}
      change={change}
      getLink={getLink}
    />
  );
};

export default CollectionBrowser;
