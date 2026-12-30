import { useRef } from "react";

// A button is only disabled on the next render, so a fast double click would
// send a form twice. Later clicks wait for the save that is already running.
export const useSingleSave = (save) => {
  const saving = useRef(null);
  return (...args) => {
    saving.current ??= save(...args).finally(() => {
      saving.current = null;
    });
    return saving.current;
  };
};
