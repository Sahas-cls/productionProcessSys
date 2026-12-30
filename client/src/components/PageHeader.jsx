import { useLocation } from "react-router-dom";
import { getRouteMeta, getSection } from "../data/routeMeta";
import { getMenuItem } from "../data/sidebarData";

// Heading row at the top of a page. `children` holds the page actions.
const PageHeader = ({ title, intro, children }) => {
  const location = useLocation();
  const section = getSection(location);
  const item = getMenuItem(getRouteMeta(location).nav);

  return (
  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
    <div className="flex min-w-0 items-center gap-4">
      {item && (
        <span
          aria-hidden="true"
          className="accent-tile h-14 w-14 rounded-2xl text-[26px] max-sm:hidden"
        >
          <item.icon />
        </span>
      )}
      <div className="min-w-0">
      {section && <p className="eyebrow mb-1">{section}</p>}
      <h1 className="page-title break-words">{title}</h1>
      {intro && <p className="mt-1 text-sm text-gray-600">{intro}</p>}
      </div>
    </div>
    {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
  </div>
  );
};

export default PageHeader;
