import { useState } from "react";

// "grid" or "table", remembered in this browser under `key`
export const useStoredView = (key) => {
  const [view, setView] = useState(() =>
    localStorage.getItem(key) === "table" ? "table" : "grid",
  );
  return [
    view,
    (next) => {
      setView(next);
      localStorage.setItem(key, next);
    },
  ];
};
