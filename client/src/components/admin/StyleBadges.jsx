import { getAccent } from "../../utils/accents";
import { getSeasonStyle } from "../../utils/seasons";

const badge =
  "inline-flex min-w-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold";

export const SeasonBadge = ({ season }) => {
  const name = season?.season || "No season";
  const { icon: Icon, className } = getSeasonStyle(name);
  return (
    <span className={`${badge} ${className}`} title={name}>
      <Icon size={13} className="shrink-0" />
      <span className="truncate">{name}</span>
    </span>
  );
};

// Short code on screen, full name for the tooltip and screen readers
export const FactoryBadge = ({ factory }) => (
  <span
    className={`${badge} shrink-0 rounded-md ${getAccent(factory?.factory_id)}`}
    title={factory?.factory_name}
  >
    <span aria-hidden="true">{factory?.factory_code || "N/A"}</span>
    <span className="sr-only">{factory?.factory_name || "N/A"}</span>
  </span>
);
