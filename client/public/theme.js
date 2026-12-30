// Runs before the page is drawn, so dark mode does not start with a white
// flash. The choice is saved by src/hooks/useTheme.js
try {
  if (localStorage.getItem("theme") === "dark") {
    document.documentElement.classList.add("dark");
  }
} catch {
  // Without storage the page stays light
}
