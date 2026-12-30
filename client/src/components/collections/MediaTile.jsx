import { Link } from "react-router-dom";
import { formatDate } from "../../utils/format";
import FileName from "../ui/FileName";
import FileThumbnail from "../ui/FileThumbnail";
import Tooltip from "../ui/Tooltip";
import MediaTypeBadge from "./MediaTypeBadge";

// Small card for one file, all of it a link. The complete name and description
// appear on hover and keyboard focus
const MediaTile = ({ item, to }) => (
  <li className="min-w-0">
    <Tooltip
      isWide
      label={
        <>
          <span className="block font-semibold">{item.name}</span>
          <span className="mt-1 block font-normal text-gray-200">
            {item.description || "No description"}
          </span>
        </>
      }
    >
      <Link
        to={to}
        className="card group flex h-full flex-col overflow-hidden transition duration-150 hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-raised active:translate-y-0 active:border-blue-600 active:bg-blue-50 active:shadow-none"
      >
        <span className="relative block border-b border-gray-200">
          <FileThumbnail item={item} />
          <MediaTypeBadge item={item} />
        </span>
        <span className="flex flex-1 flex-col px-3 py-2">
          <span className="line-clamp-2 font-semibold leading-[18px] text-gray-900 [overflow-wrap:anywhere] group-hover:text-blue-700">
            <FileName name={item.name} />
          </span>
          {item.description && (
            <span className="mt-0.5 block truncate text-xs text-gray-600">
              {item.description}
            </span>
          )}
          <span className="mt-auto block truncate pt-1 text-xs text-gray-600">
            {formatDate(item.date)} · {item.collectionName}
          </span>
        </span>
      </Link>
    </Tooltip>
  </li>
);

export default MediaTile;
