import { matchPath } from "react-router-dom";
import { getOrigin } from "../utils/referenceLinks";
import { adminSidebarData, SECTION_LABELS } from "./sidebarData";

// One entry per screen inside the app layout.
// nav:   sidebar path to highlight
// title: shown in the header
// intro: adds the page heading, for screens that have no main heading of their own
// hasOrigin: belongs to the page it was opened from. See utils/referenceLinks
const routes = [
  { path: "/dashboard", nav: "/dashboard", title: "Dashboard" },
  { path: "/factory", nav: "/factory", title: "Factories" },
  { path: "/customer", nav: "/customer", title: "Customers" },
  { path: "/season", nav: "/season", title: "Seasons" },
  { path: "/style", nav: "/style", title: "Styles" },
  { path: "/machine", nav: "/machine", title: "Machines" },
  { path: "/view-machine", nav: "/machine", title: "Machine Details" },
  { path: "/needleThreats", nav: "/needleThreats", title: "Needles & Threads" },
  { path: "/operation-bulletin/add", nav: "/operation-bulletin/add", title: "Add Operations" },
  { path: "/operation-bulletin/list", nav: "/operation-bulletin/list", title: "Operations" },
  { path: "/operation-bulletin/*", nav: "/operation-bulletin/list", title: "Operation Details" },
  { path: "/operations/*", nav: "/operation-bulletin/list", title: "Edit Operation" },
  { path: "/technical-data", nav: "/operation-bulletin/list", title: "Technical Data" },
  { path: "/sub-operation/videos", hasOrigin: true, title: "Operation Reference" },
  { path: "/sub-operation/images", hasOrigin: true, title: "Operation Reference" },
  { path: "/sub-operation/allMedia", hasOrigin: true, title: "Operation Reference" },
  { path: "/sub-operation/*", nav: "/operation-bulletin/list", title: "Operation Media" },
  { path: "/helper/*", hasOrigin: true, title: "Operation Reference" },
  { path: "/bulletin/list-view", nav: "/bulletin/list-view", title: "Operation Bulletin" },
  { path: "/bulletin/*", nav: "/bulletin/list-view", title: "Workstations" },
  { path: "/workstation/*", nav: "/bulletin/list-view", title: "Workstations" },
  { path: "/helper-workstation/*", nav: "/bulletin/list-view", title: "Helper Workstations" },
  { path: "/layout/create-new-layout/*", nav: "/bulletin/list-view", title: "Create Layout" },
  { path: "/layout", nav: "/Layout", title: "Layouts" },
  { path: "/layout/*", nav: "/Layout", title: "Layout Files" },
  { path: "/style/*", nav: "/style", title: "Style Files" },
  { path: "/innovations/attachments", nav: "/innovations/attachments", title: "Attachments" },
  { path: "/innovations/jig-operations", nav: "/innovations/jig-operations", title: "Jig Operations" },
  { path: "/innovations/attachments/*", nav: "/innovations/attachments", title: "Collection" },
  { path: "/innovations/jig-operations/*", nav: "/innovations/jig-operations", title: "Collection" },
  { path: "/special/*", nav: null, title: "Special Videos" },
  { path: "/special-videos/*", nav: null, title: "Upload Special Video" },
  { path: "/open-camera", nav: "/bulletin/list-view", title: "Camera" },
  { path: "/reports", nav: "/reports", title: "Reports" },
  { path: "/manage-users", nav: "/manage-users", title: "Manage Users" },
  { path: "/user/notifications", nav: null, title: "Notifications" },
];

export const getRouteMeta = ({ pathname, search }) => {
  const route = routes.find(({ path }) => matchPath(path, pathname));
  if (!route) return { title: "Operation Bulletin", nav: null };
  return route.hasOrigin ? { ...route, nav: getOrigin(search).nav } : route;
};

// Sidebar section a page belongs to
export const getSection = (location) => {
  const { nav } = getRouteMeta(location);
  const item = adminSidebarData.find(
    ({ navigateTo, submenu }) =>
      nav && (navigateTo === nav || submenu?.some((sub) => sub.navigateTo === nav)),
  );
  if (!item) return null;
  const start = Object.keys(SECTION_LABELS)
    .map(Number)
    .filter((id) => id <= item.id)
    .pop();
  return SECTION_LABELS[start];
};

// Steps that lead to a page: menu group, list page, then the page itself.
// Only pages that can be opened on their own get a path.
// page: name of the page, or { title, parent }. parent: { title, path, state }
export const getBreadcrumbs = (location, page) => {
  const { pathname } = location;
  const { nav, title } = getRouteMeta(location);
  const { title: pageName, parent: pageParent } =
    typeof page === "string" ? { title: page } : (page ?? {});
  const group = adminSidebarData.find((item) =>
    item.submenu?.some((sub) => sub.navigateTo === nav),
  );
  const parent = routes.find((route) => route.path.toLowerCase() === nav?.toLowerCase());
  const isParentPage = !nav || nav.toLowerCase() === pathname.toLowerCase();

  return [
    group && { title: group.title },
    !isParentPage && parent && { title: parent.title, path: nav },
    pageParent,
    { title: pageName ?? title },
  ].filter(Boolean);
};
