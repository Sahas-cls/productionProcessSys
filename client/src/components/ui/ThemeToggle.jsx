import { LuMoon, LuSun } from "react-icons/lu";
import { useTheme } from "../../hooks/useTheme";
import Tooltip from "./Tooltip";

const ThemeToggle = () => {
  const { isDark, toggle } = useTheme();
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";
  return (
    <Tooltip label={label}>
      <button
        type="button"
        aria-label={label}
        className="icon-btn rounded-lg p-2"
        onClick={toggle}
      >
        {isDark ? <LuSun size={20} /> : <LuMoon size={20} />}
      </button>
    </Tooltip>
  );
};

export default ThemeToggle;
