const TONES = {
  indigo: "bg-blue-100 text-blue-700",
  teal: "bg-cyan-100 text-cyan-800",
  amber: "bg-amber-100 text-amber-800",
};

// Heading of a part of the page. count: what it holds. children: its action
const SectionHeading = ({ id, icon, tone, title, count, children }) => (
  <div className="flex items-center gap-3">
    <span
      aria-hidden="true"
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${TONES[tone]}`}
    >
      {icon}
    </span>
    <h2 id={id} className="section-title min-w-0">
      {title}
    </h2>
    {count !== undefined && (
      <span aria-live="polite" className="shrink-0 text-sm font-medium text-gray-600">
        {count}
      </span>
    )}
    {children && <div className="ml-auto shrink-0">{children}</div>}
  </div>
);

export default SectionHeading;
