import { useEffect, useRef, useState } from "react";
import { LuImage, LuPlay } from "react-icons/lu";
import { getVideoThumbnail } from "../../utils/videoThumbnail";

// Preview area of a file card. Shows an icon when no preview can be made.
const FileThumbnail = ({ item }) => {
  const { url, isVideo, size, type } = item;
  const ref = useRef(null);
  const [source, setSource] = useState(isVideo ? null : url);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!isVideo) return;
    let isWanted = false;
    let isMounted = true;
    // Only read videos that are on screen
    const observer = new IntersectionObserver(([entry]) => {
      isWanted = entry.isIntersecting;
      if (!isWanted) return;
      getVideoThumbnail({ url, size, type }, () => isMounted && isWanted).then(
        (preview) => {
          if (!isMounted || !preview) return;
          setSource(preview);
          observer.disconnect();
        },
      );
    });
    observer.observe(ref.current);
    return () => {
      isMounted = false;
      observer.disconnect();
    };
  }, [isVideo, url, size, type]);

  return (
    <span
      ref={ref}
      className="relative flex aspect-video w-full items-center justify-center overflow-hidden bg-gray-100 text-gray-400"
    >
      {!isLoaded && !isVideo && <LuImage size={28} />}
      {source && (
        <img
          src={source}
          alt=""
          loading="lazy"
          onLoad={() => setIsLoaded(true)}
          onError={() => setSource(null)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${
            isLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
      {isVideo && (
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-900/70 text-white transition-colors duration-150 group-hover:bg-blue-600">
            <LuPlay size={18} className="ml-0.5 fill-current" />
          </span>
        </span>
      )}
    </span>
  );
};

export default FileThumbnail;
