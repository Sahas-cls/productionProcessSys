import { useId, useState } from "react";
import { LuChevronDown } from "react-icons/lu";

// The list only has to help choosing. Typing narrows it down
const MAX_VISIBLE = 100;

// Text field that picks one of many options: { id, label, hint }.
// The value only changes when an option is picked or the text is cleared, so
// half a word never replaces what was chosen. With allowCustom the typed text
// itself is the value.
const SearchSelect = ({
  value,
  options,
  onChange,
  onBlur,
  // Name of a chosen value that is not in the options, or not yet
  selectedLabel = "",
  allowCustom = false,
  className = "",
  ...props
}) => {
  const listId = useId();
  // Null while the user is not typing
  const [text, setText] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const all = options ?? [];
  const selected = all.find(({ id }) => String(id) === String(value));
  const label = allowCustom
    ? value
    : value
      ? (selected?.label ?? selectedLabel)
      : "";
  const words = (text ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  const matches = all.filter(({ label: name, hint }) =>
    words.every((word) => `${name} ${hint ?? ""}`.toLowerCase().includes(word)),
  );
  const visible = matches.slice(0, MAX_VISIBLE);

  const close = () => {
    setIsOpen(false);
    setActive(-1);
    setText(null);
  };
  const pick = (option) => {
    onChange(allowCustom ? option.label : option.id, option);
    close();
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) return setIsOpen(true);
      if (!visible.length) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      const next =
        active < 0 && step < 0
          ? visible.length - 1
          : (active + step + visible.length) % visible.length;
      setActive(next);
      document
        .getElementById(`${listId}-${next}`)
        ?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter" && isOpen) {
      // Never sends the form while the list is open
      event.preventDefault();
      if (visible[active]) pick(visible[active]);
      else if (visible.length === 1) pick(visible[0]);
      else if (allowCustom) close();
    } else if (event.key === "Escape" && isOpen) {
      // Closes the list, not the drawer around it
      event.stopPropagation();
      close();
    }
  };

  return (
    <div className="relative">
      <input
        type="text"
        role="combobox"
        autoComplete="off"
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        {...props}
        value={text ?? label ?? ""}
        className={`form-input !pr-9 ${className}`}
        onFocus={(event) => {
          event.target.select();
          setIsOpen(true);
        }}
        onClick={() => setIsOpen(true)}
        onChange={(event) => {
          const typed = event.target.value;
          setText(typed);
          setIsOpen(true);
          setActive(-1);
          if (allowCustom || typed === "") onChange(typed);
        }}
        onKeyDown={handleKeyDown}
        onBlur={(event) => {
          close();
          onBlur?.(event);
        }}
      />
      <LuChevronDown
        size={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-600"
      />
      {isOpen && (
        <ul
          id={listId}
          role="listbox"
          // Keeps the focus in the text field
          onMouseDown={(event) => event.preventDefault()}
          className="absolute z-30 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white p-1 text-[13px] shadow-raised"
        >
          {visible.map((option, index) => (
            <li
              key={option.id}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={option === selected}
              className={`cursor-pointer rounded-md px-3 py-2 [overflow-wrap:anywhere] ${
                index === active
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-900 hover:bg-gray-100"
              } ${option === selected ? "font-semibold" : ""}`}
              onClick={() => pick(option)}
            >
              {option.label}
              {option.hint && (
                <span className="block text-xs font-normal text-gray-600">
                  {option.hint}
                </span>
              )}
            </li>
          ))}
          {matches.length > MAX_VISIBLE && (
            <li className="px-3 py-2 text-gray-600">
              {matches.length - MAX_VISIBLE} more. Type to narrow the list.
            </li>
          )}
          {!visible.length && (
            <li className="px-3 py-2 text-gray-600">
              {!options
                ? "Loading..."
                : allowCustom
                  ? "Nothing matches. Your text will be used."
                  : "Nothing matches"}
            </li>
          )}
        </ul>
      )}
    </div>
  );
};

export default SearchSelect;
