const apiUrl = import.meta.env.VITE_API_URL;

export const PAGE_SIZE = 24;

export const SORTS = {
  newest: { label: "Newest first" },
  number: {
    label: "Style number",
    compare: (a, b) => compareText(a.style_no, b.style_no),
  },
  name: {
    label: "Style name",
    compare: (a, b) =>
      compareText(a.style_name, b.style_name) ||
      compareText(a.style_no, b.style_no),
  },
};

const compareText = (a, b) =>
  (a ?? "").localeCompare(b ?? "", undefined, { numeric: true });

// Address of a stored file. Names can hold spaces and characters such as "#"
export const getFileUrl = (path) =>
  path.startsWith("http")
    ? path
    : `${apiUrl}/api/b2-files/${path.split("/").map(encodeURIComponent).join("/")}`;

const LABELS = { front: "Front", back: "Back" };

// Images of a style for a thumbnail or the viewer, front first
export const getStyleImages = ({ style_no, style_medias }) =>
  (style_medias ?? [])
    .filter(({ media_url }) => media_url)
    .map((media) => ({
      id: media.style_media_id,
      url: getFileUrl(media.media_url),
      type: media.media_type,
      label: LABELS[media.media_type] ?? "Image",
      name: `${style_no} · ${LABELS[media.media_type] ?? "Image"}`,
      date: media.createdAt,
    }))
    .sort((a, b) => (b.type === "front") - (a.type === "front"));

// Customers often use the same season names, so one filter covers them all
export const getSeasonKey = ({ season }) =>
  (season?.season ?? "").trim().toLowerCase();

// Choices for a filter, taken from the styles, A-Z
export const getOptions = (styles, getOption) =>
  [
    ...new Map(
      styles
        .map(getOption)
        .filter(({ id, name }) => id && name)
        .map((option) => [option.id, option]),
    ).values(),
  ].sort((a, b) => compareText(a.name, b.name));

// Lists of operations and bulletins only hold ids. Adds the drawing, factory,
// customer and season of the style list
export const addStyleDetails = (list, styles) => {
  if (!list) return null;
  const details = new Map(styles?.map((style) => [style.style_id, style]));
  return list.map((style) => ({ ...details.get(style.style_id), ...style }));
};

export const countSubOperations = ({ operations }) =>
  (operations ?? []).reduce(
    (total, { subOperations }) => total + (subOperations?.length ?? 0),
    0,
  );

// Every word of the search has to appear somewhere in the style.
// getText: adds text that only one page knows
export const filterStyles = (
  styles,
  { search, factory, customer },
  getText = () => "",
) => {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return styles.filter((style) => {
    if (factory && String(style.factory_id) !== factory) return false;
    if (customer && String(style.customer_id) !== customer) return false;
    if (!words.length) return true;
    const text = [
      style.style_no,
      style.style_name,
      style.style_description,
      style.factory?.factory_name,
      style.factory?.factory_code,
      style.customer?.customer_name,
      style.season?.season,
      getText(style),
    ]
      .join(" ")
      .toLowerCase();
    return words.every((word) => text.includes(word));
  });
};

export const downloadFile = ({ url, name }) => {
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.target = "_blank";
  document.body.appendChild(link);
  link.click();
  link.remove();
};
