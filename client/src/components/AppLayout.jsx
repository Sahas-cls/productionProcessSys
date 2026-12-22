import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import PageHeader from "./PageHeader";
import Sidebar from "./Sidebar";
import { getRouteMeta } from "../data/routeMeta";
import { getNavIcon, getTone } from "../data/tones";

// Keeps the sidebar and header mounted while only the page content changes.
const AppLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const contentRef = useRef(null);
  const { title, intro, nav } = getRouteMeta(pathname);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Animated here rather than with a keyed wrapper, so pages that change
    // their own URL keep their state.
    contentRef.current?.animate(
      [
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 260, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
    );
  }, [pathname]);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="relative flex min-w-0 flex-1 flex-col">
        <Header
          title={title}
          onMenuClick={() => setIsSidebarOpen(true)}
        />

        <main
          ref={contentRef}
          data-tone={getTone(nav)}
          className="min-w-0 flex-1"
        >
          {intro && (
            <div className="px-4 pt-6 md:px-8">
              <PageHeader title={title} intro={intro} icon={getNavIcon(nav)} />
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
