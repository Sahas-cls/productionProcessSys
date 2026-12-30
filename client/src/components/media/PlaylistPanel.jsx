import { useEffect, useRef, useState } from "react";
import { LuChevronDown } from "react-icons/lu";

// List beside the player on a large screen, and folded below it on a smaller
// one. children: <li> entries, the shown one with aria-current inside it
const PlaylistPanel = ({
  id,
  label,
  caption,
  title,
  position,
  count,
  className = "",
  children,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const listRef = useRef(null);

  // Brings the current entry into the list without moving the page
  useEffect(() => {
    const list = listRef.current;
    const entry = list?.querySelector("[aria-current]");
    if (!entry) return;
    const above = entry.getBoundingClientRect().top - list.getBoundingClientRect().top;
    const below = above + entry.offsetHeight - list.clientHeight;
    if (above < 0) list.scrollTop += above;
    else if (below > 0) list.scrollTop += below;
  }, [position, isOpen, count]);

  const heading = (
    <span className="min-w-0 flex-1 text-left">
      <span className="block text-xs font-semibold text-blue-700">{caption}</span>
      <span className="block font-semibold text-gray-900 [overflow-wrap:anywhere]">
        {title}
      </span>
    </span>
  );
  const badge = (
    <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-xs font-semibold tabular-nums text-gray-900 shadow-card">
      {position} of {count}
    </span>
  );

  return (
    <nav
      aria-label={label}
      className={`card overflow-hidden xl:sticky xl:top-[88px] xl:flex xl:max-h-[calc(100vh-104px)] xl:flex-col ${className}`}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={id}
        className="flex w-full items-center gap-3 bg-blue-50 px-4 py-3 focus-visible:ring-inset focus-visible:ring-offset-0 xl:hidden"
        onClick={() => setIsOpen(!isOpen)}
      >
        {heading}
        {badge}
        <LuChevronDown
          size={18}
          className={`shrink-0 text-gray-600 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      <div className="hidden items-center gap-3 border-b border-gray-200 bg-blue-50 px-4 py-3 xl:flex">
        {heading}
        {badge}
      </div>
      <ol
        id={id}
        ref={listRef}
        className={`max-h-[55vh] divide-y divide-gray-200 overflow-y-auto xl:block xl:max-h-none xl:min-h-0 xl:flex-1 ${
          isOpen ? "border-t border-gray-200 xl:border-t-0" : "hidden"
        }`}
      >
        {children}
      </ol>
    </nav>
  );
};

export default PlaylistPanel;
