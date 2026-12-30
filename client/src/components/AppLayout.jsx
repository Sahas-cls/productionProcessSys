import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import PageHeader from "./PageHeader";
import Sidebar from "./Sidebar";
import { getRouteMeta } from "../data/routeMeta";

const COLLAPSED_KEY = "sidebarCollapsed";

// Keeps the sidebar and header mounted while only the page content changes.
const AppLayout = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(
    () => localStorage.getItem(COLLAPSED_KEY) === "true",
  );
  // Set by pages whose name comes from the server, such as a folder. Text, or
  // { title, parent, hidesNavigation }: parent adds a step to the breadcrumb,
  // hidesNavigation leaves only the page
  const [pageName, setPageName] = useState(null);
  const location = useLocation();
  const { pathname } = location;
  const contentRef = useRef(null);
  const { title, intro } = getRouteMeta(location);
  const hasNavigation = !pageName?.hidesNavigation;

  useEffect(() => {
    localStorage.setItem(COLLAPSED_KEY, isCollapsed);
  }, [isCollapsed]);

  useEffect(() => {
    window.scrollTo(0, 0);
    // Animated here rather than with a keyed wrapper, so pages that change
    // their own URL keep their state.
    contentRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 150,
      easing: "ease-out",
    });
  }, [pathname]);

  return (
    <div className="flex min-h-screen">
      {hasNavigation && (
        <Sidebar
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          isCollapsed={isCollapsed}
          onCollapsedChange={setIsCollapsed}
        />
      )}

      <div className="relative flex min-w-0 flex-1 flex-col">
        {hasNavigation && (
          <Header
            pageName={pageName}
            onMenuClick={() => setIsDrawerOpen(true)}
            isSidebarCollapsed={isCollapsed}
            onSidebarToggle={() => setIsCollapsed(!isCollapsed)}
          />
        )}

        <main ref={contentRef} className="min-w-0 flex-1">
          {intro && (
            <div className="px-4 pt-6 md:px-8">
              <PageHeader title={title} intro={intro} />
            </div>
          )}
          <Outlet context={setPageName} />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
