import { LuImage, LuPlay } from "react-icons/lu";
import { getExtension } from "../../utils/format";

// On the preview of a file: indigo for a video, teal for an image
const MediaTypeBadge = ({ item: { name, isVideo } }) => {
  const extension = getExtension(name);
  return (
    <span
      className={`absolute left-2 top-2 inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold text-white shadow-card ${
        isVideo ? "bg-blue-600" : "bg-cyan-700"
      }`}
    >
      {isVideo ? <LuPlay size={10} className="fill-current" /> : <LuImage size={12} />}
      {isVideo ? "Video" : "Image"}
      {extension && ` · ${extension}`}
    </span>
  );
};

export default MediaTypeBadge;
