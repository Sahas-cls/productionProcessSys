import { useEffect, useRef } from "react";

const FOCUSABLE =
  'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), video, [tabindex="0"]';

// Keeps focus inside, closes with Escape, and stops the page behind scrolling
export const useDialogBehaviour = (ref, onClose, canClose = true) => {
  const latest = useRef({ onClose, canClose });
  useEffect(() => {
    latest.current = { onClose, canClose };
  });

  useEffect(() => {
    const opener = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    ref.current?.focus();

    const handleKeyDown = (event) => {
      // A confirmation on top of this dialog handles its own keys
      const { classList } = document.body;
      if (
        classList.contains("swal2-shown") &&
        !classList.contains("swal2-toast-shown")
      ) {
        return;
      }
      if (event.key === "Escape" && latest.current.canClose) {
        latest.current.onClose();
      }
      if (event.key !== "Tab" || !ref.current) return;
      const items = [...ref.current.querySelectorAll(FOCUSABLE)];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = overflow;
      opener?.focus?.();
    };
  }, [ref]);
};
