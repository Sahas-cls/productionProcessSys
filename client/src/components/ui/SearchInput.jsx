import { useEffect, useRef } from "react";
import { LuSearch, LuX } from "react-icons/lu";

// Ctrl+K (or Cmd+K) focuses the field and Escape clears it.
// alsoCtrlB: keeps the older Ctrl+B of some pages working as well
const SearchInput = ({ value, onChange, placeholder, alsoCtrlB = false }) => {
  const ref = useRef(null);

  useEffect(() => {
    const handleKeyDown = (event) => {
      const key = event.key.toLowerCase();
      if (
        (event.ctrlKey || event.metaKey) &&
        (key === "k" || (alsoCtrlB && key === "b"))
      ) {
        event.preventDefault();
        ref.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [alsoCtrlB]);

  return (
    <div className="relative w-full sm:w-72">
      <LuSearch
        size={16}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
      />
      <input
        ref={ref}
        type="text"
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => event.key === "Escape" && onChange("")}
        className="form-input pl-9 pr-16"
      />
      {value ? (
        <button
          type="button"
          aria-label="Clear search"
          title="Clear search"
          className="icon-btn absolute right-1.5 top-1/2 -translate-y-1/2"
          onClick={() => onChange("")}
        >
          <LuX size={14} />
        </button>
      ) : (
        <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-gray-200 bg-gray-50 px-1.5 text-[11px] text-gray-500 sm:block">
          Ctrl K
        </kbd>
      )}
    </div>
  );
};

export default SearchInput;
