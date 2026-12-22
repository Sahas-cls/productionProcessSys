import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { GiHamburgerMenu } from "react-icons/gi";
import { IoChevronDown, IoLogOutOutline } from "react-icons/io5";
import { MdOutlineNotificationsActive } from "react-icons/md";
import { useAuth } from "../hooks/useAuth";
import useNotifications from "../hooks/useNotifications";

const Header = ({ title, onMenuClick }) => {
  const { user: loggedUser } = useAuth();
  const [showOptions, setShowOptions] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const apiUrl = import.meta.env.VITE_API_URL;
  const firstName = localStorage.getItem("userName")?.split(" ")[0] || "Guest";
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
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-gray-200 bg-white/95 px-4 backdrop-blur md:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Open menu"
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
          onClick={onMenuClick}
        >
          <GiHamburgerMenu size={20} />
        </button>
        <p className="truncate text-sm text-gray-500">
          <span className="hidden sm:inline">Operation Bulletin</span>
          <span className="mx-2 hidden text-gray-300 sm:inline">/</span>
          <span className="font-medium text-gray-900">{title}</span>
        </p>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          className="group relative rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
          title="Notifications"
          aria-label={`Notifications, ${unreadCount} unread`}
          onClick={() => {
            navigate("/user/notifications", { state: { userId: 1 } });
          }}
        >
          <MdOutlineNotificationsActive
            size={22}
            className="transition-transform duration-200 group-hover:scale-105"
          />
          {unreadCount > 0 && (
            <motion.span
              key={unreadCount}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold text-white ring-2 ring-white"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </motion.span>
          )}
        </button>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            aria-expanded={showOptions}
            className="flex items-center gap-2 rounded-lg p-1.5 transition-colors hover:bg-gray-100"
            onClick={() => setShowOptions(!showOptions)}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-900 text-xs font-semibold uppercase text-white">
              {firstName[0]}
            </span>
            <span className="hidden text-left leading-tight sm:block">
              <span className="block text-sm font-semibold text-gray-800">
                {firstName}
              </span>
              <span className="block text-xs text-gray-500">
                {isAdmin ? "Admin" : "User"}
              </span>
            </span>
            <IoChevronDown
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
                <button
                  type="button"
                  onClick={handleLogout}
                  className="menu-item text-red-600 hover:bg-red-50 hover:text-red-700"
                >
                  <IoLogOutOutline size={18} />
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
