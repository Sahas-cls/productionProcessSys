import { NEEDLE_THREAD_KINDS } from "../../utils/needleThread";

const Count = ({ kind, records, isLoading, error }) => {
  if (isLoading && !records.length) {
    return <span className="skeleton mt-1 block h-3 w-20" />;
  }
  return (
    <span className="block text-xs text-gray-600 sm:text-[13px]">
      {error
        ? "Count not available"
        : `${records.length} ${records.length === 1 ? kind.noun : kind.plural}`}
    </span>
  );
};

// Switches between the needle and the thread list.
// lists: { needles, threads }, each with records, isLoading and error
const NeedleThreadTabs = ({ value, lists, onChange }) => (
  <div
    role="group"
    aria-label="List"
    className="mt-6 grid max-w-xl grid-cols-2 gap-3"
  >
    {Object.entries(NEEDLE_THREAD_KINDS).map(([id, kind]) => {
      const isSelected = value === id;
      return (
        <button
          key={id}
          type="button"
          aria-pressed={isSelected}
          className={`flex min-w-0 items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors duration-150 sm:px-4 ${
            isSelected
              ? "border-blue-600 bg-blue-50 ring-1 ring-inset ring-blue-600"
              : "border-gray-300 bg-white hover:border-blue-300 hover:bg-gray-50"
          }`}
          onClick={() => onChange(id)}
        >
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              isSelected ? "bg-white shadow-card" : kind.accentTint
            } ${kind.accentText}`}
          >
            <kind.icon size={20} />
          </span>
          <span className="min-w-0 flex-1">
            <span
              className={`block text-sm font-semibold ${
                isSelected ? "text-blue-700" : "text-gray-900"
              }`}
            >
              {kind.tab}
            </span>
            <Count kind={kind} {...lists[id]} />
          </span>
        </button>
      );
    })}
  </div>
);

export default NeedleThreadTabs;
