import { matchPath } from "react-router-dom";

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
  { path: "/operation-bulletin/*", nav: "/operation-bulletin/list", title: "Operations" },
  { path: "/operations/*", nav: "/operation-bulletin/list", title: "Edit Operation" },
  { path: "/technical-data", nav: "/operation-bulletin/list", title: "Technical Data" },
  { path: "/sub-operation/*", nav: "/operation-bulletin/list", title: "Operation Media" },
  { path: "/helper/*", nav: "/operation-bulletin/list", title: "Helper Operation Media" },
  { path: "/bulletin/list-view", nav: "/bulletin/list-view", title: "Operation Bulletin", intro: "Open a style to see its workstations" },
  { path: "/bulletin/*", nav: "/bulletin/list-view", title: "Operation Bulletin" },
  { path: "/workstation/*", nav: "/bulletin/list-view", title: "Workstations" },
  { path: "/helper-workstation/*", nav: "/bulletin/list-view", title: "Helper Workstations" },
  { path: "/layout/create-new-layout/*", nav: "/bulletin/list-view", title: "Create Layout" },
  { path: "/layout", nav: "/Layout", title: "Layouts", intro: "Layouts and tech packs for each style" },
  { path: "/layout/*", nav: "/Layout", title: "Layouts" },
  { path: "/style/*", nav: "/style", title: "Style Files" },
  { path: "/innovations/attachments", nav: "/innovations/attachments", title: "Attachments", intro: "Manage your files and folders" },
  { path: "/innovations/jig-operations", nav: "/innovations/jig-operations", title: "Jig Operations", intro: "Manage your jig operation folders" },
  { path: "/innovations/attachments/*", nav: "/innovations/attachments", title: "Attachments" },
  { path: "/innovations/jig-operations/*", nav: "/innovations/jig-operations", title: "Jig Operations" },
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
