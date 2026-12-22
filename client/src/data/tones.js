import { adminSidebarData } from "./sidebarData";

// Section colour by sidebar path (or by title for a group without its own page)
const TONES = {
  "/dashboard": "blue",
  "/factory": "sky",
  "/customer": "violet",
  "/season": "orange",
  "/style": "pink",
  "/machine": "teal",
  "/needleThreats": "violet",
  "/operation-details": "blue",
  "/operation-bulletin/add": "blue",
  "/operation-bulletin/list": "blue",
  "/bulletin/list-view": "teal",
  "/Layout": "orange",
  Innovations: "pink",
  "/innovations/attachments": "pink",
  "/innovations/jig-operations": "pink",
  "/reports": "sky",
  "/manage-users": "violet",
};

export const getTone = (key) => TONES[key] ?? "blue";

const navItems = adminSidebarData.flatMap((item) => item.submenu ?? [item]);

export const getNavIcon = (path) =>
  navItems.find((item) => item.navigateTo === path)?.icon;
