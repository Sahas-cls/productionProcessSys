import { Link } from "react-router-dom";
import { LuImage, LuPlay } from "react-icons/lu";
import { formatSmvUnit } from "../../utils/format";
import PlaylistPanel from "./PlaylistPanel";

const Count = ({ icon, count, noun, className }) =>
  count > 0 && (
    <span className={`inline-flex items-center gap-1 font-semibold ${className}`}>
      {icon}
      {count}
      <span className="sr-only">
        {noun}
        {count === 1 ? "" : "s"}
      </span>
    </span>
  );

const Entry = ({ operation, number, isCurrent, to }) => {
  const { name, smv, videoCount, imageCount } = operation;
  return (
    <li>
      <Link
        to={to}
        replace
        aria-current={isCurrent ? "true" : undefined}
        className={`flex min-h-14 gap-3 border-l-[3px] px-3 py-2.5 transition-colors duration-150 focus-visible:ring-inset focus-visible:ring-offset-0 ${
          isCurrent
            ? "border-blue-600 bg-blue-50"
            : "border-transparent hover:bg-gray-50"
        }`}
      >
        <span
          className={`flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full px-1 text-xs font-semibold tabular-nums ${
            isCurrent ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700"
          }`}
        >
          {number}
        </span>
        <span className="min-w-0 flex-1">
          <span
            className={`block leading-5 [overflow-wrap:anywhere] ${
              isCurrent ? "font-semibold text-blue-700" : "font-medium text-gray-900"
            }`}
          >
            {name || "N/A"}
          </span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-gray-600">
            <span className="tabular-nums">SMV {formatSmvUnit(smv)}</span>
            <Count
              icon={<LuPlay size={12} className="fill-current" />}
              count={videoCount}
              noun="video"
              className="text-blue-700"
            />
            <Count
              icon={<LuImage size={13} />}
              count={imageCount}
              noun="image"
              className="text-cyan-800"
            />
            {!videoCount && !imageCount && <span>No media</span>}
          </span>
        </span>
      </Link>
    </li>
  );
};

// Operations of the current main operation, in the order of the bulletin.
// getLink(operation): address of the viewer for it
const OperationPlaylist = ({ group, currentId, getLink, className }) => {
  const { name, operations } = group;
  return (
    <PlaylistPanel
      id="operation-playlist"
      label={`Operations in ${name}`}
      caption="Operations in this group"
      title={name}
      position={operations.findIndex(({ id }) => id === currentId) + 1}
      count={operations.length}
      className={className}
    >
      {operations.map((operation, index) => (
        <Entry
          key={operation.id}
          operation={operation}
          number={index + 1}
          isCurrent={operation.id === currentId}
          to={getLink(operation)}
        />
      ))}
    </PlaylistPanel>
  );
};

export default OperationPlaylist;
