import { useState } from "react";
import { LuMaximize2 } from "react-icons/lu";
import { describeMediaFailure } from "../../utils/mediaFailure";
import { MediaFailure, MediaLoading } from "./MediaStatus";

// Image in the main area of the reference viewer. Give it a key per image
const ReferenceImage = ({ item, onEnlarge }) => {
  const [attempt, setAttempt] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [failure, setFailure] = useState(null);

  return (
    <div className="relative flex aspect-video max-h-[var(--media-height)] w-full items-center justify-center overflow-hidden bg-gray-950">
      {!failure && (
        <button
          type="button"
          aria-label={`Enlarge ${item.name}`}
          className="group h-full w-full focus-visible:ring-inset focus-visible:ring-offset-0"
          disabled={!isLoaded}
          onClick={onEnlarge}
        >
          <img
            key={attempt}
            // An empty address would not report an error
            src={item.url || "data:,"}
            alt={item.name}
            className="h-full w-full object-contain"
            onLoad={() => setIsLoaded(true)}
            onError={() => describeMediaFailure(item.url).then(setFailure)}
          />
          {isLoaded && (
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-gray-950/75 px-3 py-2 text-[13px] font-semibold text-white group-hover:bg-blue-600">
              <LuMaximize2 size={15} />
              Enlarge
            </span>
          )}
        </button>
      )}
      {!isLoaded && !failure && <MediaLoading label="Loading image" />}
      {failure && (
        <MediaFailure
          failure={failure}
          onRetry={() => {
            setFailure(null);
            setAttempt(attempt + 1);
          }}
        />
      )}
    </div>
  );
};

export default ReferenceImage;
