import { useRef } from "react";
import { createPortal } from "react-dom";
import { LuX } from "react-icons/lu";
import { useDialogBehaviour } from "../../hooks/useDialogBehaviour";

const Modal = ({
  title,
  description,
  onClose,
  canClose = true,
  wide = false,
  footer,
  children,
}) => {
  const ref = useRef(null);
  useDialogBehaviour(ref, onClose, canClose);

  return createPortal(
    <div className="overlay fixed inset-0 z-50 flex items-end justify-center bg-gray-950/50 sm:items-center sm:p-4">
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`modal-panel flex max-h-[92vh] w-full flex-col rounded-b-none outline-none sm:rounded-b-xl ${
          wide ? "max-w-3xl" : "max-w-xl"
        }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-gray-200 px-5 py-4">
          <div className="min-w-0">
            <h2 className="section-title">{title}</h2>
            {description && (
              <p className="mt-0.5 truncate text-gray-500">{description}</p>
            )}
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close"
            title={canClose ? "Close" : "Wait for the upload to finish"}
            disabled={!canClose}
            onClick={onClose}
          >
            <LuX size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-2 border-t border-gray-200 px-5 py-3">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
};

export default Modal;
