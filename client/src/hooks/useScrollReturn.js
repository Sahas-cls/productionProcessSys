import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// Scroll position per entry of the browser history
const positions = new Map();

// Puts the page back where it was when the user returns with Back.
// isReady: the content is on screen, so the page has its full height.
export const useScrollReturn = (isReady) => {
  const { key } = useLocation();
  const isReturning = useNavigationType() === "POP";
  const [target] = useState(() => (isReturning ? positions.get(key) : null));
  const latestKey = useRef(key);
  const isDone = useRef(false);

  useEffect(() => {
    latestKey.current = key;
  }, [key]);

  // Runs while the page is still on screen
  useLayoutEffect(
    () => () => positions.set(latestKey.current, window.scrollY),
    [],
  );

  useEffect(() => {
    if (!isReady || isDone.current) return;
    isDone.current = true;
    if (target) window.scrollTo(0, target);
  }, [isReady, target]);
};
