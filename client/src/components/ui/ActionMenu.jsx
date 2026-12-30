import { useEffect, useRef, useState } from "react";
import { LuEllipsisVertical } from "react-icons/lu";
import Tooltip from "./Tooltip";

// Three-dot menu. items: [{ label, icon, danger, onSelect }]
// Opens on its first item. Arrow keys, Home and End move between items, and
// Escape returns to the button.
const ActionMenu = ({ label, items }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    menuRef.current?.firstElementChild?.focus();
    const close = (event) => {
      if (!ref.current?.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [isOpen]);

  const closeAndReturn = () => {
    setIsOpen(false);
    buttonRef.current?.focus();
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") return closeAndReturn();
    if (event.key === "Tab") return setIsOpen(false);

    const options = [...menuRef.current.children];
    const current = options.indexOf(document.activeElement);
    const next = {
      ArrowDown: current + 1,
      ArrowUp: current - 1,
      Home: 0,
      End: -1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    options.at(next % options.length).focus();
  };

  return (
    <div
      className="relative"
      ref={ref}
      onKeyDown={isOpen ? handleKeyDown : undefined}
    >
      <Tooltip label={!isOpen && "More actions"}>
        <button
          ref={buttonRef}
          type="button"
          className="icon-btn"
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
        >
          <LuEllipsisVertical size={16} />
        </button>
      </Tooltip>
      {isOpen && (
        <div role="menu" ref={menuRef} className="menu mt-1 animate-pop-in">
          {items.map(({ label: text, icon, danger, onSelect }) => (
            <button
              key={text}
              type="button"
              role="menuitem"
              tabIndex={-1}
              className={`menu-item ${danger ? "menu-item-danger" : ""}`}
              onClick={() => {
                // Whatever opens next gives the focus back to this button
                closeAndReturn();
                onSelect();
              }}
            >
              {icon}
              {text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ActionMenu;
