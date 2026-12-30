import { cloneElement, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const GAP = 8;

const getPosition = (element, side) => {
  const box = element.getBoundingClientRect();
  return side === "right"
    ? { left: box.right + GAP, top: box.top + box.height / 2, transform: "translateY(-50%)" }
    : { left: box.left + box.width / 2, top: box.bottom + GAP, transform: "translateX(-50%)" };
};

// Keeps a wide label inside the window
const MARGIN = 170;

// Label for an icon-only control, on hover and keyboard focus. The control
// still needs its own aria-label, so the tooltip is hidden from screen readers.
// isWide: for some lines of text, such as a complete file name
const Tooltip = ({ label, side = "bottom", isWide, children }) => {
  const [position, setPosition] = useState(null);
  const timer = useRef(null);

  const hide = () => {
    clearTimeout(timer.current);
    setPosition(null);
  };
  const show = (element, delay) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (element.isConnected) setPosition(getPosition(element, side));
    }, delay);
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  // Scrolling or Escape would leave the label in the wrong place
  useEffect(() => {
    if (!position) return;
    const handleKeyDown = (event) => event.key === "Escape" && setPosition(null);
    const handleScroll = () => setPosition(null);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScroll, true);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [position]);

  if (!label) return children;

  return (
    <>
      {cloneElement(children, {
        onMouseEnter: (event) => show(event.currentTarget, 300),
        onMouseLeave: hide,
        onFocus: (event) => {
          if (event.currentTarget.matches(":focus-visible")) show(event.currentTarget, 0);
        },
        onBlur: hide,
        onMouseDown: hide,
      })}
      {position &&
        createPortal(
          <span
            className={`tooltip ${isWide ? "w-max max-w-80 whitespace-normal px-3 py-2 [overflow-wrap:anywhere]" : ""}`}
            style={
              isWide
                ? {
                    ...position,
                    left: Math.max(MARGIN, Math.min(position.left, window.innerWidth - MARGIN)),
                  }
                : position
            }
            aria-hidden="true"
          >
            {label}
          </span>,
          document.body,
        )}
    </>
  );
};

export default Tooltip;
