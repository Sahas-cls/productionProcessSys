import {
  LuCalendar,
  LuChartColumn,
  LuCirclePlus,
  LuClipboardList,
  LuFactory,
  LuLayoutDashboard,
  LuLayoutGrid,
  LuLightbulb,
  LuList,
  LuPaperclip,
  LuShirt,
  LuTable2,
  LuUserCog,
  LuUsers,
  LuWrench,
} from "react-icons/lu";
import { GiSewingMachine } from "react-icons/gi";
import { TbNeedleThread } from "react-icons/tb";

// Label shown above the item with this id. It covers the items after it too.
export const SECTION_LABELS = {
  0: "Workspace",
  1: "Master data",
  7: "Production",
  12: "Administration",
};

export const adminSidebarData = [
  {
    id: 0,
    title: "Dashboard",
    icon: LuLayoutDashboard,
    navigateTo: "/dashboard",
  },
  {
    id: 1,
    title: "Factory",
    icon: LuFactory,
    navigateTo: "/factory",
  },
  {
    id: 2,
    title: "Customer",
    icon: LuUsers,
    navigateTo: "/customer",
  },
  {
    id: 3,
    title: "Season",
    icon: LuCalendar,
    navigateTo: "/season",
  },
  {
    id: 4,
    title: "Style",
    icon: LuShirt,
    navigateTo: "/style",
  },
  {
    id: 5,
    title: "Machine",
    icon: GiSewingMachine,
    navigateTo: "/machine",
  },
  {
    id: 6,
    title: "Needle & Threads",
    icon: TbNeedleThread,
    navigateTo: "/needleThreats",
  },
  {
    id: 7,
    title: "Operation Details",
    icon: LuClipboardList,
    navigateTo: "/operation-details",
    submenu: [
      {
        id: 71,
        title: "Add New",
        icon: LuCirclePlus,
        navigateTo: "/operation-bulletin/add",
      },
      {
        id: 72,
        title: "View Operations",
        icon: LuList,
        navigateTo: "/operation-bulletin/list",
      },
    ],
  },
  {
    id: 8,
    title: "Operation Bulletin",
    icon: LuTable2,
    navigateTo: "/bulletin/list-view",
  },
  {
    id: 9,
    title: "Layout",
    icon: LuLayoutGrid,
    navigateTo: "/Layout",
  },
  {
    id: 10,
    title: "Innovations",
    icon: LuLightbulb,
    submenu: [
      {
        id: 100,
        title: "Attachments",
        icon: LuPaperclip,
        navigateTo: "/innovations/attachments",
      },
      {
        id: 101,
        title: "Jig Operations",
        icon: LuWrench,
        navigateTo: "/innovations/jig-operations",
      },
    ],
  },
  {
    id: 11,
    title: "Report",
    icon: LuChartColumn,
    navigateTo: "/reports",
  },
  {
    id: 12,
    title: "Manage Users",
    icon: LuUserCog,
    navigateTo: "/manage-users",
  },
];

// Menu item of a path, with the icon of its module
export const getMenuItem = (path) =>
  adminSidebarData
    .flatMap((item) => [item, ...(item.submenu ?? [])])
    .find(({ navigateTo }) => path && navigateTo === path);
