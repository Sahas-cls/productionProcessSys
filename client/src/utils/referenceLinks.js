// Links to the operation reference viewer. The address holds the operation, its
// style and the page it was opened from, so a reload or a shared link keeps the
// playlist, the breadcrumb and the menu.

// from: value in the address. nav: menu entry that stays selected
const ORIGINS = {
  bulletin: {
    nav: "/bulletin/list-view",
    getStylePage: (styleId) => ({ path: `/bulletin/${styleId}` }),
  },
  operations: {
    nav: "/operation-bulletin/list",
    getStylePage: (styleId) => ({
      path: "/operation-bulletin/operation-details",
      state: Number(styleId),
    }),
  },
  reports: { nav: "/reports" },
};

// Links without an origin, such as old bookmarks, belong to the bulletin
export const getOrigin = (search) => {
  const from = new URLSearchParams(search).get("from");
  return Object.hasOwn(ORIGINS, from ?? "") ? ORIGINS[from] : ORIGINS.bulletin;
};

// kind: "videos", "images" or "allMedia", what is shown first
export const getReferenceLink = ({ kind, id, isHelper, styleId, from }) => {
  const params = new URLSearchParams();
  if (!isHelper) params.set("subOpId", id);
  if (styleId) params.set("styleId", styleId);
  params.set("from", from);
  return `${isHelper ? `/helper/${kind}/${id}` : `/sub-operation/${kind}`}?${params}`;
};

// What the bulletin of a style needs to look the same on the way back
const getViewKey = (styleId) => `bulletinView-${styleId}`;
const getLastKey = (styleId) => `bulletinLast-${styleId}`;

// { search, media }
export const getBulletinView = (styleId) =>
  JSON.parse(sessionStorage.getItem(getViewKey(styleId)) ?? "{}");

export const saveBulletinView = (styleId, view) =>
  sessionStorage.setItem(getViewKey(styleId), JSON.stringify(view));

export const clearBulletinView = (styleId) => {
  sessionStorage.removeItem(getViewKey(styleId));
  sessionStorage.removeItem(getLastKey(styleId));
};

// Row of the operation that was viewed last
export const saveLastViewed = (styleId, rowId) =>
  sessionStorage.setItem(getLastKey(styleId), rowId);

export const takeLastViewed = (styleId) => {
  const rowId = sessionStorage.getItem(getLastKey(styleId));
  sessionStorage.removeItem(getLastKey(styleId));
  return rowId;
};

export const getRowId = (id, isHelper) => `${isHelper ? "helper" : "subop"}-${id}`;
