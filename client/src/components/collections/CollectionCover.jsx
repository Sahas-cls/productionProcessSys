import { useState } from "react";
import { LuImages } from "react-icons/lu";
import FileThumbnail from "../ui/FileThumbnail";

const TONES = [
  { surface: "bg-cyan-50", back: "bg-cyan-600", front: "from-cyan-300 to-cyan-400", icon: "text-cyan-300" },
  { surface: "bg-amber-50", back: "bg-amber-500", front: "from-amber-200 to-amber-300", icon: "text-amber-300" },
  { surface: "bg-blue-50", back: "bg-blue-500", front: "from-blue-200 to-blue-300", icon: "text-blue-300" },
  { surface: "bg-violet-50", back: "bg-violet-500", front: "from-violet-200 to-violet-300", icon: "text-violet-300" },
];
// Files that are tried before the sheet in the folder stays blank
const MAX_TRIES = 3;

// A folder with a picture sticking out: the newest image of the collection,
// otherwise one from its newest video. The colour follows the ID, so a
// collection keeps it when the list is sorted
const CollectionCover = ({ collection: { id, items } }) => {
  const [failedIds, setFailedIds] = useState([]);
  const files = items ?? [];
  const cover =
    failedIds.length < MAX_TRIES &&
    [
      ...files.filter(({ isVideo }) => !isVideo),
      ...files.filter(({ isVideo }) => isVideo),
    ].find((item) => !failedIds.includes(item.id));
  const { surface, back, front, icon } = TONES[id % TONES.length];

  return (
    <span className={`relative block aspect-[16/10] w-full overflow-hidden ${surface}`}>
      <span
        className={`absolute left-[9%] top-[8%] h-[16%] w-[34%] rounded-t-lg ${back}`}
      />
      <span className={`absolute inset-x-[9%] bottom-0 top-[16%] rounded-tr-lg ${back}`} />
      {files.length > 1 && (
        <span className="absolute inset-x-[19%] top-[21%] aspect-video -rotate-3 rounded-md bg-paper/80 shadow-card" />
      )}
      <span className="absolute inset-x-[17%] top-[23%] overflow-hidden rounded-md border-[3px] border-paper bg-paper shadow-raised transition-transform duration-200 group-hover:-translate-y-1.5">
        {cover ? (
          <FileThumbnail
            key={cover.id}
            item={cover}
            hidesPlay
            onFail={() => setFailedIds((ids) => [...ids, cover.id])}
          />
        ) : (
          <span
            className={`flex aspect-video w-full justify-center pt-[12%] ${
              items === undefined ? "animate-pulse bg-gray-200" : icon
            }`}
          >
            {items !== undefined && <LuImages size={26} />}
          </span>
        )}
      </span>
      <span
        className={`absolute inset-x-[6%] bottom-0 h-[23%] rounded-t-xl border-t border-white/60 bg-gradient-to-b shadow-[0_-3px_8px_#0f172a1f] ${front}`}
      />
    </span>
  );
};

export default CollectionCover;
