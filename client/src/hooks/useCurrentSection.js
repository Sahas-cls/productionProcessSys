import { useCallback, useEffect, useRef, useState } from "react";

// Just below the page header
const LINE = 140;

// Which of the sections on the page the user is looking at.
// ids: element ids from top to bottom. choose(id) marks one until the user
// scrolls, because the last sections can't reach the top of the window.
export const useCurrentSection = (ids) => {
  const [current, setCurrent] = useState(null);
  const isChosen = useRef(false);
  const key = ids.join(" ");

  useEffect(() => {
    const names = key.split(" ").filter(Boolean);
    let frame = 0;
    const update = () => {
      frame = 0;
      if (isChosen.current) return;
      const isAtEnd =
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 2;
      const passed = names.filter((id) => {
        const element = document.getElementById(id);
        return element && element.getBoundingClientRect().top <= LINE;
      });
      setCurrent((isAtEnd ? names.at(-1) : passed.at(-1)) ?? names[0] ?? null);
    };
    const handleScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    const release = () => {
      isChosen.current = false;
    };
    const releasing = ["wheel", "touchmove", "pointerdown", "keydown"];

    update();
    window.addEventListener("scroll", handleScroll, { passive: true });
    releasing.forEach((type) =>
      window.addEventListener(type, release, { passive: true, capture: true }),
    );
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", handleScroll);
      releasing.forEach((type) =>
        window.removeEventListener(type, release, { capture: true }),
      );
    };
  }, [key]);

  const choose = useCallback((id) => {
    isChosen.current = true;
    setCurrent(id);
  }, []);

  return [current, choose];
};
