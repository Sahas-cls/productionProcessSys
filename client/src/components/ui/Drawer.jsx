import { useRef } from "react";
import { createPortal } from "react-dom";
import { LuX } from "react-icons/lu";
import { useDialogBehaviour } from "../../hooks/useDialogBehaviour";

// Panel on the right for forms and details that belong to the page behind it
const Drawer = ({
  title,
  description,
  icon,
  onClose,
  canClose = true,
  wide = false,
  footer,
  children,
}) => {
  const ref = useRef(null);
  useDialogBehaviour(ref, onClose, canClose);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex animate-fade-in justify-end bg-gray-950/50 backdrop-blur-md"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && canClose) onClose();
      }}
    >
      <div
        ref={ref}
        data-drawer={wide ? "wide" : ""}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`flex h-full w-full animate-slide-in flex-col bg-white/90 shadow-2xl outline-none focus-visible:ring-0 ${
          wide ? "max-w-2xl" : "max-w-md"
        }`}
      >
        <div className="flex items-start gap-3 border-b border-gray-200 px-5 py-4">
          {icon}
          <div className="min-w-0 flex-1">
            <h2 className="drawer-title">{title}</h2>
            {description && (
              <p className="mt-1 break-words text-sm text-gray-600">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close"
            disabled={!canClose}
            onClick={onClose}
          >
            <LuX size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-2 border-t border-gray-200 bg-gray-50/70 px-5 py-3">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
};

export default Drawer;
