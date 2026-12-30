import { LuCircleCheck, LuCircleX } from "react-icons/lu";
import { getAccent } from "../../utils/accents";
import { getStatusLabel, getTypeCode, isWorking } from "../../utils/machines";

// The colour follows the short code, so the same type always looks the same
const getColour = (code) =>
  getAccent([...code].reduce((sum, letter) => sum + letter.charCodeAt(0), 0));

export const MachineType = ({ type }) => {
  const code = getTypeCode(type);
  if (!code) return "N/A";
  return (
    <span className="flex items-center gap-2.5" title={type}>
      <span
        aria-hidden="true"
        className={`flex h-8 w-9 shrink-0 items-center justify-center rounded-md text-xs font-bold ${getColour(code)}`}
      >
        {code}
      </span>
      <span className="line-clamp-2">{type}</span>
    </span>
  );
};

export const MachineStatus = ({ status }) => {
  const Icon = isWorking(status) ? LuCircleCheck : LuCircleX;
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        isWorking(status)
          ? "bg-green-50 text-green-700"
          : "bg-red-50 text-red-700"
      }`}
    >
      <Icon size={14} className="shrink-0" />
      {getStatusLabel(status)}
    </span>
  );
};
