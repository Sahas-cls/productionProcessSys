import { useEffect, useRef, useState } from "react";
import {
  LuHandHelping,
  LuImage,
  LuPanelLeftClose,
  LuPlay,
  LuSearch,
} from "react-icons/lu";
import Tooltip from "../ui/Tooltip";

const plural = (count, noun) => `${count} ${noun}${count === 1 ? "" : "s"}`;

const MediaCounts = ({ videos, images }) => (
  <span className="mt-0.5 flex gap-3 text-xs font-medium">
    {videos > 0 && (
      <span
        title={plural(videos, "video file")}
        className="inline-flex items-center gap-1 text-blue-700"
      >
        <LuPlay size={11} className="fill-current" />
        {videos}
        <span className="sr-only">video files</span>
      </span>
    )}
    {images > 0 && (
      <span
        title={plural(images, "image file")}
        className="inline-flex items-center gap-1 text-cyan-800"
      >
        <LuImage size={12} />
        {images}
        <span className="sr-only">image files</span>
      </span>
    )}
    {!videos && !images && (
      <span className="font-normal text-gray-600">No media</span>
    )}
  </span>
);

const Item = ({ name, count, noun, icon, media, isCurrent, onClick }) => (
  <button
    type="button"
    aria-current={isCurrent ? "true" : undefined}
    className={`flex w-full items-center gap-2 border-l-[3px] py-2 pl-3 pr-3 text-left text-[13px] transition-colors duration-150 focus-visible:ring-inset ${
      isCurrent
        ? "border-blue-600 bg-blue-50 font-semibold text-blue-700"
        : "border-transparent text-gray-700 hover:bg-gray-50 hover:text-gray-900"
    }`}
    onClick={onClick}
  >
    {icon}
    <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
      {name}
      {media && <MediaCounts {...media} />}
    </span>
    <span
      title={plural(count, noun)}
      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
        isCurrent ? "bg-white text-blue-700" : "bg-gray-100 text-gray-700"
      }`}
    >
      {count}
    </span>
  </button>
);

// List of the operations of a style, in their own order.
// sections: { id, name, count, isHelper, media }. isHelper: the helper
// operations. media: { videos, images }, only where files are looked for
// onHide: only when it stands beside the table
const OperationNavigator = ({ sections, currentId, onChoose, onHide }) => {
  const [search, setSearch] = useState("");
  const listRef = useRef(null);
  const keyword = search.trim().toLowerCase();
  const matches = sections.filter(({ name }) =>
    name.toLowerCase().includes(keyword),
  );

  // Follows the page, so the marked operation stays in view in a long list
  useEffect(() => {
    const list = listRef.current;
    const entry = list?.querySelector("[aria-current]");
    if (!entry) return;
    const above =
      entry.getBoundingClientRect().top - list.getBoundingClientRect().top;
    const below = above + entry.offsetHeight - list.clientHeight;
    if (above < 0) list.scrollTop += above;
    else if (below > 0) list.scrollTop += below;
  }, [currentId]);

  return (
    <nav aria-label="Operations of this style" className="flex min-h-0 flex-col">
      <div className="flex items-center gap-1.5 border-b border-gray-200 p-3">
        <div className="relative min-w-0 flex-1">
          <LuSearch
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            placeholder="Find an operation"
            aria-label="Find an operation"
            className="form-input pl-9"
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Escape" || !search) return;
              // Only clears the field, and leaves a panel around it open
              event.stopPropagation();
              event.nativeEvent.stopImmediatePropagation();
              setSearch("");
            }}
          />
        </div>
        {onHide && (
          <Tooltip label="Hide navigator">
            <button
              type="button"
              className="icon-btn p-2"
              aria-label="Hide navigator"
              onClick={onHide}
            >
              <LuPanelLeftClose size={16} />
            </button>
          </Tooltip>
        )}
      </div>
      <ul ref={listRef} className="min-h-0 flex-1 overflow-y-auto py-1.5">
        {matches.map(({ id, name, count, isHelper, media }) => (
          <li
            key={id}
            className={isHelper ? "mt-1.5 border-t border-gray-200 pt-1.5" : ""}
          >
            <Item
              name={name}
              count={count}
              media={media}
              noun={isHelper ? "helper operation" : "sub-operation"}
              icon={
                isHelper && (
                  <LuHandHelping size={16} className="shrink-0 text-violet-700" />
                )
              }
              isCurrent={currentId === id}
              onClick={() => onChoose(id)}
            />
          </li>
        ))}
        {!matches.length && (
          <li className="px-4 py-3 text-[13px] text-gray-600">
            No operation has this name
          </li>
        )}
      </ul>
    </nav>
  );
};

export default OperationNavigator;
