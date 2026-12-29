import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { LuChevronDown, LuX } from "react-icons/lu";
import concordLogo from "../assets/Sidebar-a/concord_logo.png";
import { adminSidebarData, SECTION_LABELS } from "../data/sidebarData";
import { getRouteMeta } from "../data/routeMeta";
import GeoShapes from "./GeoShapes";

const itemClass = (active) =>
  `relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold transition duration-200 focus-visible:ring-offset-0 ${
    active ? "text-white" : "text-[#c4bce9] hover:translate-x-[3px] hover:bg-white/10 hover:text-white"
  }`;

const SectionLabel = ({ itemId, isCollapsed }) =>
  SECTION_LABELS[itemId] ? (
    <>
      <p
        className={`px-3 pb-2 text-[10px] font-extrabold uppercase tracking-[0.13em] text-[#a89dd4] ${
          itemId === 0 ? "" : "pt-5"
        } ${
          isCollapsed ? "lg:hidden" : ""
        }`}
      >
        {SECTION_LABELS[itemId]}
      </p>
      {isCollapsed && itemId !== 0 && (
        <div className="mx-3 my-3 hidden border-t border-white/10 lg:block" />
      )}
    </>
  ) : null;

// Slides between items when the active page changes
const ActivePill = () => (
  <motion.span
    layoutId="sidebar-active"
    className="absolute inset-0 rounded-xl border border-[#cbbcff44] bg-nav-active shadow-nav-active"
    transition={{ type: "spring", stiffness: 420, damping: 36 }}
  />
);

const Sidebar = ({ isOpen, onClose, isCollapsed, onCollapsedChange }) => {
  const { pathname } = useLocation();
  const activePath = getRouteMeta(pathname).nav;
  const activeParentId = adminSidebarData.find((item) =>
    item.submenu?.some((sub) => sub.navigateTo === activePath),
  )?.id;
  const [expandedMenu, setExpandedMenu] = useState(activeParentId ?? null);

  // Keep the group that holds the current page open
  useEffect(() => {
    if (activeParentId !== undefined) setExpandedMenu(activeParentId);
  }, [activeParentId]);

  // Close the mobile drawer with Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Collapsing only applies to the desktop sidebar, never to the mobile drawer
  const hideText = isCollapsed ? "lg:hidden" : "";

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 z-40 bg-primary/60 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-[248px] shrink-0 isolate flex-col border-r border-[#6255a04d] bg-sidebar transition-[transform,visibility,width] duration-200 ease-out lg:visible lg:sticky lg:top-0 lg:z-30 lg:translate-x-0 ${isCollapsed ? "lg:w-[68px]" : ""} ${
          isOpen ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <GeoShapes />
        <div className="flex h-[72px] shrink-0 items-center gap-3 border-b border-white/10 px-5">
          <img src={concordLogo} alt="" className="h-8 w-8 object-contain" />
          <div className={`min-w-0 flex-1 ${hideText}`}>
            <p className="truncate font-display text-lg font-bold leading-tight tracking-tight text-white">
              Concord Group
            </p>
            <p className="truncate text-[10px] uppercase tracking-[0.12em] text-[#c5baf2]">Operation Bulletin</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-1.5 text-blue-100 hover:bg-white/10 lg:hidden"
          >
            <LuX size={18} />
          </button>
        </div>

        <nav aria-label="Main" className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-none px-3 py-4">
          <ul className="space-y-0.5">
            {adminSidebarData.map((item) => {
              const isExpanded = expandedMenu === item.id;

              if (!item.submenu) {
                const isActive = item.navigateTo === activePath;
                return (
                  <li key={item.id}>
                    <SectionLabel itemId={item.id} isCollapsed={isCollapsed} />
                    <Link
                      to={item.navigateTo}
                      onClick={onClose}
                      aria-current={isActive ? "page" : undefined}
                      title={isCollapsed ? item.title : undefined}
                      className={itemClass(isActive)}
                    >
                      {isActive && <ActivePill />}
                      <item.icon
                        className={`relative shrink-0 text-[18px] ${isActive ? "text-white" : "text-blue-200"}`}
                      />
                      <span className={`relative truncate ${hideText}`}>{item.title}</span>
                    </Link>
                  </li>
                );
              }

              return (
                <li key={item.id}>
                  <SectionLabel itemId={item.id} isCollapsed={isCollapsed} />
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    title={isCollapsed ? item.title : undefined}
                    onClick={() => {
                      // The group needs room for its links
                      onCollapsedChange(false);
                      setExpandedMenu(isExpanded && !isCollapsed ? null : item.id);
                    }}
                    className={
                      isCollapsed && item.id === activeParentId
                        ? `${itemClass(false)} lg:bg-white/10 lg:text-white`
                        : itemClass(false)
                    }
                  >
                    <item.icon className="shrink-0 text-[18px] text-blue-200" />
                    <span className={`flex-1 truncate ${hideText}`}>{item.title}</span>
                    <LuChevronDown
                      className={`transition-transform duration-200 ${hideText} ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.ul
                        className={`ml-5 space-y-1 overflow-hidden border-l border-white/10 pl-3 ${hideText}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: "easeOut" }}
                      >
                        {item.submenu.map((subItem) => {
                          const isActive = subItem.navigateTo === activePath;
                          return (
                            <li key={subItem.id} className="first:pt-1">
                              <Link
                                to={subItem.navigateTo}
                                onClick={onClose}
                                aria-current={isActive ? "page" : undefined}
                                className={itemClass(isActive)}
                              >
                                {isActive && <ActivePill />}
                                <subItem.icon
                                  className={`relative shrink-0 text-base ${isActive ? "text-white" : "text-blue-200"}`}
                                />
                                <span className="relative truncate">
                                  {subItem.title}
                                </span>
                              </Link>
                            </li>
                          );
                        })}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
