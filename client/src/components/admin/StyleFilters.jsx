import { getSeasonStyle } from "../../utils/seasons";
import FilterSelect from "../ui/FilterSelect";
import SearchInput from "../ui/SearchInput";

// More seasons than this would push the styles down the page
const MAX_CHIPS = 8;

const SeasonChip = ({ name, count, isActive, onClick }) => {
  const { icon: Icon, className } = getSeasonStyle(name);
  const colors =
    count || isActive ? className : "bg-gray-200/70 text-gray-600";
  return (
    <button
      type="button"
      aria-pressed={isActive}
      className={`flex min-h-9 max-w-full items-center gap-2 rounded-full border-2 px-3 text-[13px] font-semibold transition-colors duration-150 ${colors} ${
        isActive ? "border-current" : "border-transparent hover:border-current/40"
      }`}
      onClick={onClick}
    >
      <Icon size={15} className="shrink-0" />
      <span className="min-w-0 text-left [overflow-wrap:anywhere]">{name}</span>
      <span className="tabular-nums">{count}</span>
    </button>
  );
};

// seasons: { id, name, count }, where count follows the other filters.
// end and summary: more controls and the count, for a toolbar of two rows
const StyleFilters = ({
  filters,
  factories,
  customers,
  seasons,
  onChange,
  alsoCtrlB,
  end,
  summary,
}) => {
  const setSeason = (season) => onChange({ season });
  return (
    <div className={end ? "mt-4 space-y-2.5" : "mt-6 space-y-3"}>
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput
          alsoCtrlB={alsoCtrlB}
          value={filters.search}
          onChange={(search) => onChange({ search })}
          placeholder="Number, name, description"
        />
        {(factories.length > 0 || filters.factory) && (
          <FilterSelect
            label="Factory"
            all="All factories"
            value={filters.factory}
            options={factories}
            onChange={(factory) => onChange({ factory })}
          />
        )}
        {(customers.length > 0 || filters.customer) && (
          <FilterSelect
            label="Customer"
            all="All customers"
            value={filters.customer}
            options={customers}
            onChange={(customer) => onChange({ customer })}
          />
        )}
        {seasons.length > MAX_CHIPS && (
          <FilterSelect
            label="Season"
            all="All seasons"
            value={filters.season}
            options={seasons.map(({ id, name, count }) => ({
              id,
              name: `${name} (${count})`,
            }))}
            onChange={setSeason}
          />
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 empty:hidden">
        {seasons.length > 0 && seasons.length <= MAX_CHIPS && (
          <div role="group" aria-label="Season" className="flex flex-wrap gap-2">
            {seasons.map(({ id, name, count }) => (
              <SeasonChip
                key={id}
                name={name}
                count={count}
                isActive={filters.season === id}
                onClick={() => setSeason(filters.season === id ? "" : id)}
              />
            ))}
          </div>
        )}
        {summary}
        {end && (
          <div className="ml-auto flex items-center gap-3">{end}</div>
        )}
      </div>
    </div>
  );
};

export default StyleFilters;
