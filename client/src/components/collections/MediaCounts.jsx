import { LuFiles, LuImage, LuPlay } from "react-icons/lu";
import { plural } from "../../utils/collections";

const Count = ({ icon, className, children }) => (
  <span className={`inline-flex items-center gap-1 whitespace-nowrap font-semibold ${className}`}>
    {icon}
    {children}
  </span>
);

// Files of a collection in one line. Unknown is not shown as zero
const MediaCounts = ({ collection: { items, videoCount, imageCount } }) => {
  if (items === undefined) return <span className="skeleton block h-5 w-40" />;
  if (!items) return <span className="text-gray-600">Files could not be counted</span>;
  if (!items.length) return <span className="text-gray-600">No files yet</span>;
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-0.5">
      <Count icon={<LuFiles size={14} />} className="text-gray-900">
        {plural(items.length, "file")}
      </Count>
      {videoCount > 0 && (
        <Count icon={<LuPlay size={12} className="fill-current" />} className="text-blue-700">
          {plural(videoCount, "video")}
        </Count>
      )}
      {imageCount > 0 && (
        <Count icon={<LuImage size={14} />} className="text-cyan-800">
          {plural(imageCount, "image")}
        </Count>
      )}
    </span>
  );
};

export default MediaCounts;
