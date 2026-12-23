import { useEffect, useRef, useState } from "react";
import { LuEllipsisVertical } from "react-icons/lu";

// Three-dot menu. items: [{ label, icon, danger, onSelect }]
const ActionMenu = ({ label, items }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const close = (event) => {
      if (event.key === "Escape" || !ref.current?.contains(event.target)) {
        if (event.type === "keydown" && event.key !== "Escape") return;
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [isOpen]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className="icon-btn"
        title="More actions"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        <LuEllipsisVertical size={16} />
      </button>
      {isOpen && (
        <div role="menu" className="menu mt-1 animate-pop-in">
          {items.map(({ label: text, icon, danger, onSelect }) => (
            <button
              key={text}
              type="button"
              role="menuitem"
              className={`menu-item ${danger ? "menu-item-danger" : ""}`}
              onClick={() => {
                setIsOpen(false);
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
