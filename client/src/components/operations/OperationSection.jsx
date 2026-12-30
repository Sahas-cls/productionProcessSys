import { LuChevronDown } from "react-icons/lu";

const TONES = {
  main: {
    header: "bg-blue-50 border-blue-600",
    label: "bg-blue-100 text-blue-700",
  },
  helper: {
    header: "bg-violet-50 border-violet-600",
    label: "bg-violet-100 text-violet-700",
  },
};

// One operation with a tinted heading that opens and closes it.
// kind: "main" or "helper". hasKind: false leaves out the word for it
// children: the content, shown while it is open
// handle, innerRef and style: for a section that can be dragged
const OperationSection = ({
  id,
  kind,
  title,
  subtitle,
  badge,
  isOpen,
  isBusy,
  hasKind = true,
  handle,
  innerRef,
  style,
  onToggle,
  actions,
  children,
}) => {
  const tone = TONES[kind];
  const bodyId = `${id}-body`;
  return (
    <section
      id={id}
      ref={innerRef}
      style={style}
      className={`card scroll-mt-[88px] ${isBusy ? "opacity-50" : ""}`}
    >
      {/* Stays visible while scrolling through a long operation */}
      <header
        className={`sticky top-[72px] z-[2] flex flex-wrap items-center gap-x-2 gap-y-1 border-l-4 px-3 py-2 ${tone.header} ${
          isOpen ? "rounded-t-xl" : "rounded-xl"
        }`}
      >
        {handle}
        <h2 className="min-w-0 flex-1 basis-56">
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={bodyId}
            className="group flex w-full items-center gap-3 rounded-lg px-1 py-1 text-left"
            onClick={onToggle}
          >
            <LuChevronDown
              size={18}
              className={`shrink-0 text-gray-600 transition-transform duration-200 group-hover:text-blue-700 ${
                isOpen ? "" : "-rotate-90"
              }`}
            />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span className="section-title [overflow-wrap:anywhere]">
                  {title}
                </span>
                {hasKind && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-xs font-semibold ${tone.label}`}
                  >
                    {kind === "main" ? "Main" : "Helper"}
                  </span>
                )}
              </span>
              {subtitle && (
                <span className="block text-xs font-normal text-gray-600">
                  {subtitle}
                </span>
              )}
            </span>
            <span className="shrink-0 rounded-full bg-white px-3 py-1 text-[13px] font-semibold tabular-nums text-gray-900 shadow-card">
              {badge}
            </span>
          </button>
        </h2>
        {actions && (
          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            {actions}
          </div>
        )}
      </header>
      <div id={bodyId} hidden={!isOpen} className="border-t border-gray-200">
        {isOpen && children}
      </div>
    </section>
  );
};

export default OperationSection;
