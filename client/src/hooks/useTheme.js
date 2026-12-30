import { useEffect, useState } from "react";

// public/theme.js reads the same key before the page is drawn
const KEY = "theme";
const root = document.documentElement;

// Light or dark mode of this browser. Light until someone chooses dark
export const useTheme = () => {
  const [isDark, setIsDark] = useState(() => root.classList.contains("dark"));

  useEffect(() => {
    root.classList.toggle("dark", isDark);
  }, [isDark]);

  // Changed in another tab
  useEffect(() => {
    const follow = ({ key, newValue }) => key === KEY && setIsDark(newValue === "dark");
    window.addEventListener("storage", follow);
    return () => window.removeEventListener("storage", follow);
  }, []);

  const toggle = () => {
    localStorage.setItem(KEY, isDark ? "light" : "dark");
    setIsDark(!isDark);
  };
  return { isDark, toggle };
};
