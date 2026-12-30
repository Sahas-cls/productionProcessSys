import { useEffect, useRef } from "react";

const FOCUSABLE =
  'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), video, [tabindex="0"]';

// Keeps focus inside, closes with Escape, and stops the page behind scrolling.
// Focus starts on the element marked data-autofocus, or on the dialog itself.
export const useDialogBehaviour = (ref, onClose, canClose = true) => {
  const latest = useRef({ onClose, canClose });
  useEffect(() => {
    latest.current = { onClose, canClose };
  });

  useEffect(() => {
    const opener = document.activeElement;
    const { overflow, paddingRight } = document.body.style;
    // Fills the space of the hidden scrollbar, so the page behind stays put
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
    const start = ref.current?.querySelector("[data-autofocus]") ?? ref.current;
    start?.focus();

    const handleKeyDown = (event) => {
      // A confirmation on top of this dialog handles its own keys
      const { classList } = document.body;
      if (
        classList.contains("swal2-shown") &&
        !classList.contains("swal2-toast-shown")
      ) {
        return;
      }
      // Only the top one reacts when a dialog is opened from another
      const dialogs = document.querySelectorAll(
        '[aria-modal="true"]:not(.swal2-popup)',
      );
      if (dialogs[dialogs.length - 1] !== ref.current) return;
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
      document.body.style.paddingRight = paddingRight;
      opener?.focus?.();
    };
  }, [ref]);
};
