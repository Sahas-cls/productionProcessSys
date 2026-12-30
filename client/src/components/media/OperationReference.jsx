import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useOutletContext,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  LuChevronLeft,
  LuChevronRight,
  LuFocus,
  LuFolderSearch,
  LuUpload,
  LuVideoOff,
  LuX,
} from "react-icons/lu";
import { useAuth } from "../../hooks/useAuth";
import { useMediaList } from "../../hooks/useMediaList";
import { useStyleOperations } from "../../hooks/useStyleOperations";
import { formatSmvUnit, isBlank } from "../../utils/format";
import {
  getOrigin,
  getReferenceLink,
  getRowId,
  saveLastViewed,
} from "../../utils/referenceLinks";
import { downloadFile } from "../../utils/styles";
import BackLink from "../ui/BackLink";
import FilePreview from "../ui/FilePreview";
import { EmptyState, ErrorState } from "../ui/States";
import MediaUploadDialog from "./MediaUploadDialog";
import OperationPlaylist from "./OperationPlaylist";
import ReferenceImage from "./ReferenceImage";
import ReferenceMaterials from "./ReferenceMaterials";
import VideoPlayer from "./VideoPlayer";

// Kept while the user moves from one video to the next
const DEFAULT_SETTINGS = {
  speed: 1,
  isLooping: false,
  isMuted: false,
  volume: 1,
};

const Fact = ({ label, isStrong, children }) => (
  <div className="min-w-0">
    <dt className="text-xs text-gray-600">{label}</dt>
    <dd
      className={`leading-6 [overflow-wrap:anywhere] ${
        isStrong
          ? "font-display text-lg font-bold tabular-nums text-blue-700"
          : "font-medium text-gray-900"
      }`}
    >
      {isBlank(children) ? "N/A" : children}
    </dd>
  </div>
);

// Only what is recorded for the operation is listed. Its main operation, style
// and ID are in the heading of the page
const getFacts = ({ smv, machine, facts }) => [
  ["SMV", formatSmvUnit(smv)],
  ["Machine type", machine],
  ...facts.filter(([, value]) => !isBlank(value)),
];

const OperationFacts = ({ operation }) => (
  <section className="card px-4 py-3 sm:px-5">
    <h2 className="section-title">Operation information</h2>
    <dl className="mt-1.5 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-[repeat(auto-fill,minmax(9rem,1fr))]">
      {getFacts(operation).map(([label, value]) => (
        <Fact key={label} label={label} isStrong={label === "SMV"}>
          {value}
        </Fact>
      ))}
    </dl>
    {!isBlank(operation.remark) && (
      <dl className="mt-2.5 border-t border-gray-200 pt-2">
        <Fact label="Remark">{operation.remark}</Fact>
      </dl>
    )}
  </section>
);

// The same in one line, so it fits above the video in focus mode
const FactLine = ({ operation }) => (
  <dl className="mt-1 flex flex-wrap gap-x-5 text-sm">
    {[...getFacts(operation), ["Remark", operation.remark]]
      .filter(([, value]) => !isBlank(value))
      .map(([label, value]) => (
        <div key={label} className="flex min-w-0 gap-1.5">
          <dt className="shrink-0 text-gray-600">{label}</dt>
          <dd className="font-semibold text-gray-900 [overflow-wrap:anywhere]">
            {value}
          </dd>
        </div>
      ))}
  </dl>
);

const StepLink = ({ operation, label, getLink, children }) => {
  const className = "btn btn-secondary min-h-11 flex-1 sm:flex-none";
  return operation ? (
    <Link
      to={getLink(operation)}
      replace
      title={operation.name}
      aria-label={`${label}: ${operation.name}`}
      className={className}
    >
      {children}
    </Link>
  ) : (
    <button type="button" disabled className={className}>
      {children}
    </button>
  );
};

// Videos and images of one operation, with the other operations beside it.
// kind: what is shown first, "videos", "images" or "allMedia"
const OperationReference = ({ kind, isHelper = false }) => {
  const location = useLocation();
  const { hOpId } = useParams();
  const [params] = useSearchParams();
  const setPageName = useOutletContext();
  const { user } = useAuth();
  const isAdmin = ["Admin", "SuperAdmin"].includes(user?.userRole);
  // Links from before the address held the operation used the page state
  const operationId = isHelper
    ? hOpId
    : (params.get("subOpId") ?? location.state?.subOpId);

  const media = useMediaList(
    isHelper ? "helperVideos,helperImages" : "subVideos,subImages",
    operationId,
  );
  const { items, status } = media;
  const styleId =
    params.get("styleId") ?? items.find((item) => item.styleId)?.styleId;
  const { style, groups, hasFailed, refresh } = useStyleOperations(styleId);

  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  // { operationId, itemId }. Another operation starts with its own first file
  const [chosen, setChosen] = useState(null);
  const [enlargedId, setEnlargedId] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  // Without the menu, the lists and the file actions. The video goes on playing
  const [isFocused, setIsFocused] = useState(false);

  const isSame = (operation) => String(operation.id) === String(operationId);
  const related =
    groups?.filter((group) => Boolean(group.isHelper) === isHelper) ?? [];
  const group = related.find(({ operations }) => operations.some(isSame));
  const operation = group?.operations.find(isSame);
  // Goes on with the next main operation after the last one of a group
  const sequence = related.flatMap(({ operations }) => operations);
  const position = sequence.findIndex(isSame);

  const isReady = status === "ready";
  const videos = items.filter(({ isVideo }) => isVideo);
  const images = items.filter(({ isVideo }) => !isVideo);
  const [first] =
    kind === "images" ? [...images, ...videos] : [...videos, ...images];
  const current =
    (chosen?.operationId === operationId &&
      items.find(({ id }) => id === chosen.itemId)) ||
    first;
  const enlargedIndex = images.findIndex(({ id }) => id === enlargedId);

  const name =
    operation?.name ||
    location.state?.name ||
    items.find((item) => item.operation)?.operation ||
    "Operation reference";
  const origin = getOrigin(location.search);
  const from = params.get("from") ?? "bulletin";
  const stylePage = styleId && origin.getStylePage?.(styleId);
  const styleNo = style?.style_no;

  const getLink = (target) =>
    getReferenceLink({ kind, id: target.id, isHelper, styleId, from });

  // Breadcrumb: the style is a step of its own
  const { path: stylePath, state: styleState } = stylePage || {};
  useEffect(() => {
    setPageName({
      title: name,
      parent: stylePath &&
        styleNo && {
          title: `Style ${styleNo}`,
          path: stylePath,
          state: styleState,
        },
      hidesNavigation: isFocused,
    });
    return () => setPageName(null);
  }, [name, stylePath, styleState, styleNo, isFocused, setPageName]);

  useEffect(() => {
    if (!isFocused) return;
    const handleKeyDown = ({ key }) => {
      // Escape first closes a dialog or the full screen
      if (
        key === "Escape" &&
        !document.fullscreenElement &&
        !document.querySelector("[role=dialog]")
      ) {
        setIsFocused(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isFocused]);

  // The bulletin shows this row on the way back
  useEffect(() => {
    if (styleId && operationId && from === "bulletin") {
      saveLastViewed(styleId, getRowId(operationId, isHelper));
    }
  }, [styleId, operationId, from, isHelper]);

  // The playlist can be far down on a phone
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [operationId]);

  const show = (item) => {
    setChosen({ operationId, itemId: item.id });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Same rule as in the bulletin: anyone may add to a helper operation
  const canUpload = operation && (isHelper || isAdmin);
  const openUpload = canUpload ? () => setIsUploading(true) : undefined;
  const handleDelete = isAdmin
    ? async (item) => {
        const noun = item.isVideo ? "video" : "image";
        if (!(await media.remove(item, `Delete this ${noun}?`))) return;
        setEnlargedId(null);
        // The playlist shows the new count
        refresh();
      }
    : undefined;

  if (!operationId) {
    return (
      <div className="px-4 py-6 md:px-8">
        <EmptyState
          icon={<LuFolderSearch size={22} />}
          title="No operation chosen"
          text="Open a style and choose the videos or images of an operation there."
        >
          <Link to="/bulletin/list-view" className="btn btn-primary">
            Go to Operation Bulletin
          </Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div
      className={`px-4 md:px-8 ${isFocused ? "py-3 [--media-height:calc(100vh-265px)]" : "py-5 [--media-height:68vh]"}`}
    >
      {!isFocused && (
        <BackLink to={stylePage?.path ?? origin.nav} state={stylePage?.state} />
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 basis-72">
          {group && (
            <p className="eyebrow [overflow-wrap:anywhere]">{group.name}</p>
          )}
          <h1 className="mt-0.5 font-display text-xl font-bold leading-7 tracking-tight text-gray-900 [overflow-wrap:anywhere] md:text-2xl md:leading-8">
            {name}
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            {[styleNo && `Style ${styleNo}`, `ID ${operationId}`]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {isFocused && operation && <FactLine operation={operation} />}
        </div>
        {operation && (
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            {(current || isFocused) && (
              <button
                type="button"
                aria-pressed={isFocused}
                title={isFocused ? "Exit focus mode (Escape)" : "Hide the menu and lists"}
                className={`btn btn-secondary min-h-11 ${isFocused ? "" : "hidden sm:inline-flex"}`}
                onClick={() => {
                  setIsFocused(!isFocused);
                  window.scrollTo(0, 0);
                }}
              >
                {isFocused ? <LuX size={17} /> : <LuFocus size={17} />}
                {isFocused ? "Exit focus mode" : "Focus mode"}
              </button>
            )}
            <StepLink
              label="Previous operation"
              operation={sequence[position - 1]}
              getLink={getLink}
            >
              <LuChevronLeft size={18} />
              Previous
            </StepLink>
            <StepLink
              label="Next operation"
              operation={sequence[position + 1]}
              getLink={getLink}
            >
              Next
              <LuChevronRight size={18} />
            </StepLink>
          </div>
        )}
      </div>
      {!isFocused && isReady && items.length > 0 && (
        <div className="min-w-0 xl:col-start-1 mt-4">
          <ReferenceMaterials
            items={[...videos, ...images]}
            currentId={current.id}
            onChoose={show}
            onDownload={downloadFile}
            onUpload={openUpload}
            onDelete={handleDelete}
          />
        </div>
      )}
      <div
        className={`mt-4 grid gap-4 ${
          group && !isFocused
            ? "xl:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] xl:grid-rows-[auto_auto_1fr] xl:gap-5"
            : ""
        }`}
      >
        <section
          aria-label="Reference media"
          className={`min-w-0 ${
            status === "loading" || current
              ? "self-start overflow-hidden rounded-xl border border-gray-200 bg-white shadow-card"
              : ""
          }`}
        >
          {status === "loading" ? (
            <div
              role="status"
              aria-label="Loading media"
              className="skeleton aspect-video max-h-[var(--media-height)] w-full rounded-none"
            />
          ) : status === "error" ? (
            <ErrorState
              title="Videos and images could not be loaded"
              text="Check your connection and try again."
              onRetry={media.retry}
            />
          ) : !current ? (
            <EmptyState
              icon={<LuVideoOff size={22} />}
              title="No reference media yet"
              text="This operation has no videos or images. Its recorded information is shown below."
            >
              {openUpload && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={openUpload}
                >
                  <LuUpload size={16} />
                  Upload media
                </button>
              )}
            </EmptyState>
          ) : current.isVideo ? (
            <VideoPlayer
              key={current.id}
              item={current}
              settings={settings}
              onSettings={(change) =>
                setSettings((last) => ({ ...last, ...change }))
              }
              onDownload={() => downloadFile(current)}
            />
          ) : (
            <ReferenceImage
              key={current.id}
              item={current}
              onEnlarge={() => setEnlargedId(current.id)}
            />
          )}
        </section>

        {group && !isFocused && (
          <OperationPlaylist
            group={group}
            currentId={operation.id}
            getLink={getLink}
            className="order-last md:order-none xl:col-start-2 xl:row-span-3 xl:row-start-1 xl:self-start"
          />
        )}

        <div className="min-w-0 xl:col-start-1">
          {operation ? (
            !isFocused && <OperationFacts operation={operation} />
          ) : hasFailed ? (
            <ErrorState
              title="Operation information could not be loaded"
              text="Check your connection and try again."
              onRetry={refresh}
            />
          ) : (
            styleId &&
            !groups && (
              <div
                role="status"
                aria-label="Loading operation information"
                className="card space-y-4 p-5"
              >
                <div className="skeleton h-4 w-1/3" />
                <div className="skeleton h-3 w-5/6" />
              </div>
            )
          )}
        </div>
      </div>

      {enlargedIndex >= 0 && (
        <FilePreview
          canZoom
          items={images}
          index={enlargedIndex}
          onChange={(index) => {
            setEnlargedId(images[index].id);
            setChosen({ operationId, itemId: images[index].id });
          }}
          onClose={() => setEnlargedId(null)}
          onDownload={downloadFile}
          onDelete={handleDelete}
        />
      )}
      {isUploading && operation && (
        <MediaUploadDialog
          title="Upload media"
          target={{
            isHelper,
            id: operation.id,
            name: operation.name ?? "",
            mainOperationId: operation.mainOperationId,
            styleId,
            styleNo,
          }}
          types={["video", "image"]}
          onUploaded={() => {
            media.refresh();
            refresh();
          }}
          onClose={() => setIsUploading(false)}
        />
      )}
    </div>
  );
};

export default OperationReference;
