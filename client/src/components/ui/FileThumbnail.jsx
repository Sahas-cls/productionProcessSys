import { useEffect, useRef, useState } from "react";
import { LuImage, LuImageOff, LuPlay, LuVideo, LuVideoOff } from "react-icons/lu";
import { describeMediaFailure, MISSING } from "../../utils/mediaFailure";
import { getVideoThumbnail } from "../../utils/videoThumbnail";

// In place of a picture. A file that is gone looks different from one that can
// still be opened, but has no preview
const Fallback = ({ isVideo, isMissing, isSmall }) => {
  const [Icon, OffIcon] = isVideo ? [LuVideo, LuVideoOff] : [LuImage, LuImageOff];
  const Shown = isMissing ? OffIcon : Icon;
  const text = isMissing ? "File not in storage" : "Preview not available";
  const surface = isVideo ? "from-blue-50 to-blue-100" : "from-cyan-50 to-cyan-100";
  const circle = isVideo ? "bg-white text-blue-600" : "bg-white text-cyan-700";
  return (
    <span
      title={isSmall ? text : undefined}
      className={`absolute inset-0 flex flex-col items-center justify-center gap-1.5 ${
        isMissing ? "bg-gray-100" : `bg-gradient-to-br ${surface}`
      }`}
    >
      <span
        className={`flex items-center justify-center rounded-full ${
          isMissing ? "bg-gray-200 text-gray-600" : `shadow-card ${circle}`
        } ${isSmall ? "h-7 w-7" : "h-10 w-10"}`}
      >
        <Shown size={isSmall ? 14 : 20} />
      </span>
      <span className={isSmall ? "sr-only" : "text-xs font-medium text-gray-700"}>{text}</span>
    </span>
  );
};

// Preview area of a file card. Give it a key per file.
// isSmall: for a row in a list
// isWhole: shows all of the picture, on a blurred copy of itself
// hidesPlay: without the play button of a video
// onFail: runs when there is no preview
const FileThumbnail = ({ item, isSmall, isWhole, hidesPlay, onFail }) => {
  const { url, isVideo, size, type } = item;
  const ref = useRef(null);
  const [source, setSource] = useState(isVideo ? null : url);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasFailed, setHasFailed] = useState(!url);
  const [isMissing, setIsMissing] = useState(!url);

  useEffect(() => {
    if (!hasFailed) return;
    onFail?.();
    let isMounted = true;
    // Small request that tells whether the file itself is still there
    describeMediaFailure(url).then(
      (failure) => isMounted && setIsMissing(failure === MISSING),
    );
    return () => {
      isMounted = false;
    };
    // Only when it fails, not for every new onFail
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasFailed, url]);

  useEffect(() => {
    if (!isVideo || !url) return;
    let isWanted = false;
    let isMounted = true;
    // Only read videos that are on screen
    const observer = new IntersectionObserver(([entry]) => {
      isWanted = entry.isIntersecting;
      if (!isWanted) return;
      getVideoThumbnail({ url, size, type }, () => isMounted && isWanted).then(
        (preview) => {
          if (!isMounted) return;
          if (!preview) {
            // Scrolled away before its turn is not a failure
            if (isWanted) setHasFailed(true);
            return;
          }
          setHasFailed(false);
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

  const fade = `transition-opacity duration-200 ${isLoaded ? "opacity-100" : "opacity-0"}`;

  return (
    <span
      ref={ref}
      className="relative flex aspect-video w-full items-center justify-center overflow-hidden bg-gray-100 text-gray-400"
    >
      {!isLoaded && !isVideo && <LuImage size={isSmall ? 18 : 28} />}
      {source && isWhole && (
        <img
          src={source}
          alt=""
          loading="lazy"
          className={`absolute inset-0 h-full w-full scale-110 object-cover blur-lg brightness-90 ${fade}`}
        />
      )}
      {source && (
        <img
          src={source}
          alt=""
          loading="lazy"
          onLoad={() => setIsLoaded(true)}
          onError={() => {
            setSource(null);
            setHasFailed(true);
          }}
          className={`absolute inset-0 h-full w-full ${isWhole ? "object-contain" : "object-cover"} ${fade}`}
        />
      )}
      {hasFailed && (
        <Fallback isVideo={isVideo} isMissing={isMissing} isSmall={isSmall} />
      )}
      {isVideo && !hidesPlay && !hasFailed && (
        <span className="absolute inset-0 flex items-center justify-center">
          <span
            className={`flex items-center justify-center rounded-full bg-gray-900/70 text-white transition-colors duration-150 group-hover:bg-blue-600 ${
              isSmall ? "h-7 w-7" : "h-11 w-11"
            }`}
          >
            <LuPlay size={isSmall ? 12 : 18} className="ml-0.5 fill-current" />
          </span>
        </span>
      )}
    </span>
  );
};

export default FileThumbnail;
