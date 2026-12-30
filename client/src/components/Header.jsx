import { Fragment, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import {
  LuBell,
  LuChevronDown,
  LuChevronRight,
  LuLogOut,
  LuMenu,
  LuPanelLeftClose,
  LuPanelLeftOpen,
} from "react-icons/lu";
import { getBreadcrumbs } from "../data/routeMeta";
import { useAuth } from "../hooks/useAuth";
import useNotifications from "../hooks/useNotifications";
import ThemeToggle from "./ui/ThemeToggle";
import Tooltip from "./ui/Tooltip";

const Header = ({
  pageName,
  onMenuClick,
  isSidebarCollapsed,
  onSidebarToggle,
}) => {
  const { user: loggedUser } = useAuth();
  const [showOptions, setShowOptions] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { pathname } = location;
  const apiUrl = import.meta.env.VITE_API_URL;
  const fullName = localStorage.getItem("userName") || "Guest";
  const firstName = fullName.split(" ")[0];
  const breadcrumbs = getBreadcrumbs(location, pageName);
  const SidebarIcon = isSidebarCollapsed ? LuPanelLeftOpen : LuPanelLeftClose;
  const isAdmin =
    loggedUser?.userRole === "Admin" || loggedUser?.userRole === "SuperAdmin";

  const { notificationsList, refresh: refreshNotifications } =
    useNotifications();
  const unreadCount = notificationsList.filter((n) => !n.isRead).length;

  // The header stays mounted between pages, so refresh the badge on navigation
  const previousPath = useRef(pathname);
  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    refreshNotifications();
  }, [pathname, refreshNotifications]);

  // Hide the dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowOptions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    const response = await axios.post(
      `${apiUrl}/api/user/logout`,
      {},
      { withCredentials: true },
    );
    if (response.status === 200) {
      navigate("/", { replace: true });
    }
  };

  return (
    <header className="glass-bar sticky top-0 z-20 flex h-[72px] shrink-0 items-center justify-between gap-4 border-b border-glass-line/60 px-4 md:px-8">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 -bottom-px h-0.5 bg-gradient-to-r from-accent-solid via-accent-end to-transparent"
      />
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Open menu"
          className="rounded-lg p-2 text-gray-600 transition-colors hover:bg-blue-50 hover:text-blue-700 lg:hidden"
          onClick={onMenuClick}
        >
          <LuMenu size={20} />
        </button>
        <Tooltip label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}>
          <button
            type="button"
            aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="icon-btn -ml-2 hidden lg:block"
            onClick={onSidebarToggle}
          >
            <SidebarIcon size={18} />
          </button>
        </Tooltip>
        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="flex items-center gap-1.5 text-sm text-gray-600">
            {breadcrumbs.map(({ title, path, state }, index) => {
              const isLast = index === breadcrumbs.length - 1;
              // Phones only have room for the way back and the current page
              const isHidden =
                !isLast && (!path || index < breadcrumbs.length - 2);
              return (
                <Fragment key={index}>
                  <li
                    aria-current={isLast ? "page" : undefined}
                    className={
                      isLast
                        ? "truncate font-semibold text-gray-900"
                        : // A long style number shares the room with the last step
                          `${index > 0 && path ? "min-w-0 truncate" : "shrink-0"} ${
                            isHidden ? "hidden sm:block" : ""
                          }`
                    }
                  >
                    {path ? (
                      <Link to={path} state={state} className="rounded hover:text-link hover:underline">
                        {title}
                      </Link>
                    ) : (
                      title
                    )}
                  </li>
                  {!isLast && (
                    <LuChevronRight
                      aria-hidden="true"
                      size={14}
                      className={`shrink-0 text-gray-400 ${isHidden ? "hidden sm:block" : ""}`}
                    />
                  )}
                </Fragment>
              );
            })}
          </ol>
        </nav>
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        <ThemeToggle />
        <Tooltip label="Notifications">
          <button
            type="button"
            className="icon-btn relative rounded-lg p-2"
            aria-label={`Notifications, ${unreadCount} unread`}
            onClick={() => {
              navigate("/user/notifications", { state: { userId: 1 } });
            }}
          >
            <LuBell size={20} />
            {unreadCount > 0 && (
              <motion.span
                key={unreadCount}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold text-white ring-2 ring-surface"
              >
                {unreadCount > 99 ? "99+" : unreadCount}
              </motion.span>
            )}
          </button>
        </Tooltip>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            aria-expanded={showOptions}
            className="flex items-center gap-2 rounded-lg p-1.5 transition-colors hover:bg-gray-100"
            onClick={() => setShowOptions(!showOptions)}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-xs font-bold uppercase text-violet-700">
              {firstName[0]}
            </span>
            <span className="hidden text-left leading-tight sm:block">
              <span className="block text-sm font-semibold text-gray-800">
                {firstName}
              </span>
              <span className="block text-xs text-gray-600">
                {isAdmin ? "Admin" : "User"}
              </span>
            </span>
            <LuChevronDown
              className={`text-gray-400 transition-transform duration-200 ${
                showOptions ? "rotate-180" : ""
              }`}
            />
          </button>

          <AnimatePresence>
            {showOptions && (
              <motion.div
                className="menu origin-top-right"
                initial={{ opacity: 0, scale: 0.95, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -6 }}
                transition={{ duration: 0.15 }}
              >
                <div className="mb-1 border-b border-gray-200 px-3 py-2">
                  <p className="max-w-[200px] truncate text-sm font-medium text-gray-900">
                    {fullName}
                  </p>
                  <p className="text-xs text-gray-500">{isAdmin ? "Admin" : "User"}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="menu-item"
                >
                  <LuLogOut size={16} />
                  Log out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export default Header;
