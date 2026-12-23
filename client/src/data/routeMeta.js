import { matchPath } from "react-router-dom";
import { adminSidebarData, SECTION_LABELS } from "./sidebarData";

// One entry per screen inside the app layout.
// nav:   sidebar path to highlight
// title: shown in the header
// intro: adds the page heading, for screens that have no main heading of their own
const routes = [
  { path: "/dashboard", nav: "/dashboard", title: "Dashboard" },
  { path: "/factory", nav: "/factory", title: "Factories", intro: "Manage factories and their departments" },
  { path: "/customer", nav: "/customer", title: "Customers", intro: "Manage customer records" },
  { path: "/season", nav: "/season", title: "Seasons", intro: "Manage seasons for each customer" },
  { path: "/style", nav: "/style", title: "Styles", intro: "Manage garment styles and their files" },
  { path: "/machine", nav: "/machine", title: "Machines", intro: "Manage sewing machines and QR labels" },
  { path: "/view-machine", nav: "/machine", title: "Machine Details" },
  { path: "/needleThreats", nav: "/needleThreats", title: "Needles & Threads", intro: "Manage needle types and thread categories" },
  { path: "/operation-bulletin/add", nav: "/operation-bulletin/add", title: "Add Operations", intro: "Import operations from Excel or enter them by hand" },
  { path: "/operation-bulletin/list", nav: "/operation-bulletin/list", title: "Operations", intro: "Find a style to see its operations" },
  { path: "/operation-bulletin/*", nav: "/operation-bulletin/list", title: "Operation Details" },
  { path: "/operations/*", nav: "/operation-bulletin/list", title: "Edit Operation" },
  { path: "/technical-data", nav: "/operation-bulletin/list", title: "Technical Data" },
  { path: "/sub-operation/*", nav: "/operation-bulletin/list", title: "Operation Media" },
  { path: "/helper/*", nav: "/operation-bulletin/list", title: "Helper Operation Media" },
  { path: "/bulletin/list-view", nav: "/bulletin/list-view", title: "Operation Bulletin", intro: "Open a style to see its workstations" },
  { path: "/bulletin/*", nav: "/bulletin/list-view", title: "Workstations" },
  { path: "/workstation/*", nav: "/bulletin/list-view", title: "Workstations" },
  { path: "/helper-workstation/*", nav: "/bulletin/list-view", title: "Helper Workstations" },
  { path: "/layout/create-new-layout/*", nav: "/bulletin/list-view", title: "Create Layout" },
  { path: "/layout", nav: "/Layout", title: "Layouts", intro: "Layouts and tech packs for each style" },
  { path: "/layout/*", nav: "/Layout", title: "Layout Files" },
  { path: "/style/*", nav: "/style", title: "Style Files" },
  { path: "/innovations/attachments", nav: "/innovations/attachments", title: "Attachments" },
  { path: "/innovations/jig-operations", nav: "/innovations/jig-operations", title: "Jig Operations" },
  { path: "/innovations/attachments/*", nav: "/innovations/attachments", title: "Folder" },
  { path: "/innovations/jig-operations/*", nav: "/innovations/jig-operations", title: "Folder" },
  { path: "/special/*", nav: null, title: "Special Videos" },
  { path: "/reports", nav: "/reports", title: "Reports", intro: "Generate bulletins and technical sheets" },
  { path: "/manage-users", nav: "/manage-users", title: "Manage Users", intro: "Roles, passwords and account status" },
  { path: "/user/notifications", nav: null, title: "Notifications" },
];

export const getRouteMeta = (pathname) =>
  routes.find((route) => matchPath(route.path, pathname)) ?? {
    title: "Operation Bulletin",
    nav: null,
  };

// Sidebar section a page belongs to
export const getSection = (pathname) => {
  const { nav } = getRouteMeta(pathname);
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
export const getBreadcrumbs = (pathname, pageName) => {
  const { nav, title } = getRouteMeta(pathname);
  const group = adminSidebarData.find((item) =>
    item.submenu?.some((sub) => sub.navigateTo === nav),
  );
  const parent = routes.find((route) => route.path.toLowerCase() === nav?.toLowerCase());
  const isParentPage = !nav || nav.toLowerCase() === pathname.toLowerCase();

  return [
    group && { title: group.title },
    !isParentPage && parent && { title: parent.title, path: nav },
    { title: pageName ?? title },
  ].filter(Boolean);
};
