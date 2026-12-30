import { getAccent } from "../../utils/accents";

// "Victoria Secret" gives VS, "Jula" gives JU
const getInitials = (name) => {
  const words = name.split(/[\s/]+/).filter(Boolean);
  const letters =
    words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? "").slice(0, 2);
  return letters.toUpperCase();
};

const InitialsAvatar = ({ id, name }) => (
  <span
    aria-hidden="true"
    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${getAccent(id)}`}
  >
    {getInitials(name)}
  </span>
);

export default InitialsAvatar;
