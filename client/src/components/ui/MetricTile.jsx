const TONES = {
  indigo: "border-blue-100 bg-blue-50 text-blue-700",
  teal: "border-cyan-100 bg-cyan-50 text-cyan-800",
  amber: "border-amber-100 bg-amber-50 text-amber-800",
  violet: "border-violet-100 bg-violet-50 text-violet-700",
};

// Small tinted box with one number. Has to be inside a <dl>
// shortLabel: shown instead where the label would need a second line
const MetricTile = ({
  label,
  shortLabel,
  value,
  tone = "indigo",
  className = "",
}) => (
  <div className={`min-w-0 rounded-lg border px-2 py-1 sm:px-2.5 ${TONES[tone]} ${className}`}>
    <dt
      title={shortLabel && label}
      className="text-xs font-medium leading-4"
    >
      {shortLabel ? (
        <>
          <span aria-hidden="true" className="whitespace-nowrap">
            {shortLabel}
          </span>
          <span className="sr-only">{label}</span>
        </>
      ) : (
        label
      )}
    </dt>
    <dd className="font-display text-lg font-bold leading-6 tabular-nums">
      {value}
    </dd>
  </div>
);

export default MetricTile;
