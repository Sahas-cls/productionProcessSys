import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { IoChevronDown, IoClose } from "react-icons/io5";
import concordLogo from "../assets/Sidebar-a/concord_logo.png";
import { adminSidebarData } from "../data/sidebarData";
import { getRouteMeta } from "../data/routeMeta";
import { getTone } from "../data/tones";

const itemClass = (active) =>
  `relative flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors duration-150 focus-visible:ring-offset-0 ${
    active ? "text-white" : "text-gray-300 hover:bg-white/5 hover:text-white"
  }`;

// Label shown above the item with this id
const SECTION_LABELS = { 1: "Master data", 7: "Production", 12: "Administration" };

const SectionLabel = ({ itemId }) =>
  SECTION_LABELS[itemId] ? (
    <p className="px-3 pb-1.5 pt-5 text-xs font-medium text-gray-500">
      {SECTION_LABELS[itemId]}
    </p>
  ) : null;

// Slides between items when the active page changes
const ActivePill = () => (
  <motion.span
    layoutId="sidebar-active"
    className="absolute inset-0 rounded-md bg-tone"
    transition={{ type: "spring", stiffness: 420, damping: 36 }}
  />
);

const Sidebar = ({ isOpen, onClose }) => {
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
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col bg-primary transition-[transform,visibility] duration-300 ease-out lg:visible lg:sticky lg:top-0 lg:z-30 lg:translate-x-0 ${
          isOpen ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-white/10 px-5">
          <img src={concordLogo} alt="" className="h-8 w-8 object-contain" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              Concord Group
            </p>
            <p className="truncate text-xs text-gray-500">Operation Bulletin</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-1.5 text-gray-300 hover:bg-white/10 lg:hidden"
          >
            <IoClose size={20} />
          </button>
        </div>

        <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-0.5">
            {adminSidebarData.map((item) => {
              const isExpanded = expandedMenu === item.id;

              if (!item.submenu) {
                const isActive = item.navigateTo === activePath;
                return (
                  <li key={item.id} data-tone={getTone(item.navigateTo ?? item.title)}>
                    <SectionLabel itemId={item.id} />
                    <Link
                      to={item.navigateTo}
                      onClick={onClose}
                      aria-current={isActive ? "page" : undefined}
                      className={itemClass(isActive)}
                    >
                      {isActive && <ActivePill />}
                      <item.icon
                        className={`relative shrink-0 text-lg ${isActive ? "text-white" : "text-tone-bright"}`}
                      />
                      <span className="relative truncate">{item.title}</span>
                    </Link>
                  </li>
                );
              }

              return (
                <li key={item.id} data-tone={getTone(item.navigateTo ?? item.title)}>
                  <SectionLabel itemId={item.id} />
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedMenu(isExpanded ? null : item.id)}
                    className={itemClass(false)}
                  >
                    <item.icon className="shrink-0 text-lg text-tone-bright" />
                    <span className="flex-1 truncate">{item.title}</span>
                    <IoChevronDown
                      className={`transition-transform duration-200 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.ul
                        className="ml-5 space-y-1 overflow-hidden border-l border-white/10 pl-3"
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
                                  className={`relative shrink-0 text-base ${isActive ? "text-white" : "text-tone-bright"}`}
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
