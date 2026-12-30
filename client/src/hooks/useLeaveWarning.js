import { useEffect } from "react";

// The browser asks before the page is closed or reloaded with unsaved work
export const useLeaveWarning = (isActive) => {
  useEffect(() => {
    if (!isActive) return;
    const warn = (event) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isActive]);
};
