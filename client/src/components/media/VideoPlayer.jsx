import { useEffect, useRef, useState } from "react";
import {
  LuMaximize,
  LuMinimize,
  LuPause,
  LuPictureInPicture2,
  LuPlay,
  LuRepeat,
  LuRotateCcw,
  LuRotateCw,
  LuRotateCwSquare,
  LuVolume2,
  LuVolumeX,
} from "react-icons/lu";
import { toastError } from "../../utils/dialogs";
import { formatLength } from "../../utils/format";
import { describeMediaFailure } from "../../utils/mediaFailure";
import { MediaFailure, MediaLoading } from "./MediaStatus";

const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2];
const SKIP_SECONDS = 5;
// Moving the seek bar asks the server once, not for every step on the way
const SEEK_DELAY = 250;
const SLOW_AFTER = 12000;
// The server loses a connection that is not read for a while, such as during a
// long pause, without telling the browser. Without new data for this long the
// player connects again by itself, at most this often in a row
const RECONNECT_AFTER = 6000;
const MAX_RECONNECTS = 2;

// shortcut: key that does the same while the player has the focus
const Control = ({ label, shortcut, isPressed, className = "", ...props }) => (
  <button
    type="button"
    title={shortcut ? `${label} (${shortcut})` : label}
    aria-label={label}
    aria-pressed={isPressed}
    className={`inline-flex h-10 min-w-10 shrink-0 items-center justify-center gap-1 rounded-lg px-2 text-[13px] font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:text-gray-600 ${
      isPressed
        ? "bg-blue-600 text-white hover:bg-blue-500"
        : "text-gray-200 enabled:hover:bg-paper/10 enabled:hover:text-white"
    } ${className}`}
    {...props}
  />
);

// Plays one stored video through the media address of the server, which sends
// it in parts. Never starts by itself. Give it a key per video.
// settings: { speed, isLooping, isMuted, volume }
// --media-height: css variable with the height it may take
const VideoPlayer = ({ item, settings, onSettings, onDownload }) => {
  const frameRef = useRef(null);
  const videoRef = useRef(null);
  const seekTimer = useRef(null);
  // { time, isPlaying } to go on with after connecting again
  const resume = useRef(null);
  const lastData = useRef(0);
  const reconnects = useRef(0);
  const [attempt, setAttempt] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [failure, setFailure] = useState(null);
  const [isWaiting, setIsWaiting] = useState(false);
  const [isSlow, setIsSlow] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  // Null while unknown. Some recordings do not store it
  const [length, setLength] = useState(null);
  const [rotation, setRotation] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { speed, isLooping, isMuted, volume } = settings;
  const isLoading = !failure && (!isReady || isWaiting);

  // Drop the connection when the video is left, or it keeps downloading.
  // The source is set here too, so it comes back if the effect runs again.
  useEffect(() => {
    const video = videoRef.current;
    if (!item.url) {
      describeMediaFailure("").then(setFailure);
      return;
    }
    video.src = item.url;
    return () => {
      clearTimeout(seekTimer.current);
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [attempt, item.url]);

  useEffect(() => {
    const video = videoRef.current;
    // Loading a source goes back to the default speed
    video.defaultPlaybackRate = speed;
    video.playbackRate = speed;
    video.loop = isLooping;
    video.muted = isMuted;
    video.volume = volume;
  }, [speed, isLooping, isMuted, volume]);

  useEffect(() => {
    if (!isLoading) return;
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER);
    return () => {
      clearTimeout(timer);
      setIsSlow(false);
    };
  }, [isLoading]);

  useEffect(() => {
    const handleChange = () =>
      setIsFullscreen(document.fullscreenElement === frameRef.current);
    document.addEventListener("fullscreenchange", handleChange);
    return () => document.removeEventListener("fullscreenchange", handleChange);
  }, []);

  const wait = () => {
    lastData.current = Date.now();
    setIsWaiting(true);
  };

  const reload = () => {
    const video = videoRef.current;
    // A reload that did not get far has nothing newer to go on with
    if (isReady) resume.current = { time, isPlaying: !video.paused };
    setFailure(null);
    setIsReady(false);
    setIsWaiting(false);
    setAttempt(attempt + 1);
  };

  useEffect(() => {
    if (!isReady || !isWaiting || failure) return;
    const timer = setInterval(() => {
      if (Date.now() - lastData.current < RECONNECT_AFTER) return;
      if (reconnects.current >= MAX_RECONNECTS) return clearInterval(timer);
      reconnects.current += 1;
      reload();
    }, 1000);
    return () => clearInterval(timer);
  });

  const togglePlay = () => {
    const video = videoRef.current;
    if (!isReady || failure) return;
    if (!video.paused) return video.pause();
    video.play().catch((error) => {
      // Pausing right away is not a problem, and real failures arrive as onError
      if (error.name === "NotAllowedError") {
        toastError("The video did not start", "Your browser refused it. Please try again.");
      }
    });
  };

  const seek = (next, delay = 0) => {
    const target = Math.max(0, Math.min(next, length ?? Infinity));
    setTime(target);
    clearTimeout(seekTimer.current);
    seekTimer.current = setTimeout(() => {
      seekTimer.current = null;
      videoRef.current.currentTime = target;
    }, delay);
  };
  const skip = (seconds) => seek(time + seconds);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) return document.exitFullscreen();
    if (!frameRef.current.requestFullscreen) {
      // iPhones only open the video itself
      return videoRef.current.webkitEnterFullscreen();
    }
    frameRef.current
      .requestFullscreen()
      .catch(() =>
        toastError("Full screen did not open", "Your browser refused it. Please try again."),
      );
  };

  const togglePictureInPicture = () =>
    (document.pictureInPictureElement
      ? document.exitPictureInPicture()
      : videoRef.current.requestPictureInPicture()
    ).catch(() =>
      toastError("The small window did not open", "Your browser refused it. Please try again."),
    );

  const handleKeyDown = (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || failure) return;
    const { tagName } = event.target;
    // The bar and the lists use these keys themselves
    if (tagName === "INPUT" || tagName === "SELECT") return;
    const action = {
      " ": tagName !== "BUTTON" && togglePlay,
      k: togglePlay,
      ArrowLeft: () => skip(-SKIP_SECONDS),
      ArrowRight: () => skip(SKIP_SECONDS),
      m: () => onSettings({ isMuted: !isMuted }),
      l: () => onSettings({ isLooping: !isLooping }),
      f: toggleFullscreen,
    }[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };

  const isSideways = rotation % 180 !== 0;
  const canFullscreen =
    document.fullscreenEnabled ||
    "webkitEnterFullscreen" in HTMLVideoElement.prototype;
  const lengthText = length === null ? "–:––" : formatLength(length);
  const isDisabled = !isReady || Boolean(failure);

  return (
    <div
      ref={frameRef}
      role="group"
      aria-label={`Video player: ${item.name}`}
      className={`flex flex-col bg-gray-950 ${isFullscreen ? "h-full" : ""}`}
      onKeyDown={handleKeyDown}
    >
      <div
        className={`relative flex w-full items-center justify-center overflow-hidden [container-type:size] ${
          isFullscreen ? "min-h-0 flex-1" : "aspect-video max-h-[var(--media-height)]"
        }`}
      >
        <video
          key={attempt}
          ref={videoRef}
          playsInline
          preload="metadata"
          className="shrink-0 object-contain"
          style={{
            // Lying on its side, the width has to fit the height
            width: isSideways ? "100cqh" : "100cqw",
            height: isSideways ? "100cqw" : "100cqh",
            transform: rotation ? `rotate(${rotation}deg)` : undefined,
          }}
          onLoadedMetadata={({ currentTarget: video }) => {
            video.playbackRate = speed;
            video.loop = isLooping;
            video.muted = isMuted;
            video.volume = volume;
            if (resume.current) {
              video.currentTime = resume.current.time;
              // Only goes on when the user had started it
              if (resume.current.isPlaying) video.play().catch(() => {});
              resume.current = null;
            }
            setIsReady(true);
          }}
          onDurationChange={({ currentTarget: { duration } }) =>
            setLength(Number.isFinite(duration) ? duration : null)
          }
          onTimeUpdate={({ currentTarget }) => {
            // Not while the bar is being moved
            if (seekTimer.current !== null) return;
            if (!currentTarget.seeking && currentTarget.currentTime > time) reconnects.current = 0;
            setTime(currentTarget.currentTime);
          }}
          onProgress={() => {
            lastData.current = Date.now();
          }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          onWaiting={wait}
          onSeeking={wait}
          onSeeked={() => setIsWaiting(false)}
          onCanPlay={() => setIsWaiting(false)}
          onPlaying={() => setIsWaiting(false)}
          onError={async ({ currentTarget }) => {
            const code = currentTarget.error?.code;
            const reason = await describeMediaFailure(item.url, code);
            // Another attempt may have started meanwhile
            if (videoRef.current !== currentTarget) return;
            setIsPlaying(false);
            setFailure(reason);
          }}
        />

        {/* The whole picture plays and pauses. The bar has the same control
            for the keyboard and screen readers */}
        {!isDisabled && (
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            className="group absolute inset-0 flex items-center justify-center"
            onClick={togglePlay}
            onDoubleClick={canFullscreen ? toggleFullscreen : undefined}
          >
            {!isPlaying && (
              <span
                className={`flex h-20 w-20 items-center justify-center rounded-full bg-blue-600/95 text-white shadow-raised transition duration-150 group-hover:scale-105 ${
                  isWaiting ? "opacity-0 delay-300" : ""
                }`}
              >
                <LuPlay size={34} className="ml-1 fill-current" />
              </span>
            )}
          </button>
        )}
        {isLoading && (
          <MediaLoading label={isReady ? "Buffering" : "Loading video"}>
            {isSlow && (
              <button
                type="button"
                className="btn btn-secondary pointer-events-auto"
                onClick={reload}
              >
                <LuRotateCw size={16} />
                Taking long? Load again
              </button>
            )}
          </MediaLoading>
        )}
        {failure && (
          <MediaFailure failure={failure} onRetry={reload} onDownload={onDownload} />
        )}
      </div>

      <div className="border-t border-white/10 px-3 pb-2 pt-1.5 sm:px-4">
        <input
          type="range"
          aria-label="Position in the video"
          aria-valuetext={`${formatLength(time)} of ${length === null ? "unknown length" : lengthText}`}
          className="block h-6 w-full cursor-pointer accent-blue-400 disabled:cursor-not-allowed"
          min={0}
          max={length ?? 1}
          step={0.1}
          value={length === null ? 0 : Math.min(time, length)}
          disabled={isDisabled || length === null}
          onChange={(event) => seek(Number(event.target.value), SEEK_DELAY)}
        />
        <div className="flex flex-wrap items-center gap-x-1 gap-y-0.5">
          <Control
            label={isPlaying ? "Pause" : "Play"}
            shortcut="K"
            disabled={isDisabled}
            onClick={togglePlay}
          >
            {isPlaying ? (
              <LuPause size={20} className="fill-current" />
            ) : (
              <LuPlay size={20} className="fill-current" />
            )}
          </Control>
          <Control
            label="Replay 5 seconds"
            shortcut="Left arrow"
            disabled={isDisabled}
            onClick={() => skip(-SKIP_SECONDS)}
          >
            <LuRotateCcw size={17} />5 s
          </Control>
          <Control
            label="Forward 5 seconds"
            shortcut="Right arrow"
            disabled={isDisabled}
            onClick={() => skip(SKIP_SECONDS)}
          >
            5 s<LuRotateCw size={17} />
          </Control>
          <p className="mr-auto px-1.5 text-[13px] tabular-nums text-gray-300">
            <span className="font-semibold text-white">{formatLength(time)}</span>
            {" / "}
            <span title={length === null ? "The recording does not store its length" : undefined}>
              {lengthText}
            </span>
          </p>

          <Control
            label={isMuted ? "Turn sound on" : "Mute"}
            shortcut="M"
            onClick={() => onSettings({ isMuted: !isMuted })}
          >
            {isMuted || !volume ? <LuVolumeX size={19} /> : <LuVolume2 size={19} />}
          </Control>
          {/* Phones set the volume with their own buttons */}
          <input
            type="range"
            aria-label="Volume"
            className="mr-1 hidden h-6 w-20 cursor-pointer accent-blue-400 sm:block"
            min={0}
            max={1}
            step={0.05}
            value={isMuted ? 0 : volume}
            onChange={(event) => {
              const next = Number(event.target.value);
              onSettings({ volume: next, isMuted: next === 0 });
            }}
          />
          <select
            aria-label="Playback speed"
            title="Playback speed"
            className={`h-10 shrink-0 cursor-pointer rounded-lg border-0 px-2 text-[13px] font-semibold ${
              speed === 1
                ? "bg-gray-800 text-gray-100 hover:bg-gray-700"
                : "bg-blue-600 text-white hover:bg-blue-500"
            }`}
            value={speed}
            onChange={(event) => onSettings({ speed: Number(event.target.value) })}
          >
            {SPEEDS.map((value) => (
              <option key={value} value={value} className="bg-gray-900 text-white">
                {value}×
              </option>
            ))}
          </select>
          <Control
            label={isLooping ? "Stop repeating" : "Repeat this video"}
            shortcut="L"
            isPressed={isLooping}
            onClick={() => onSettings({ isLooping: !isLooping })}
          >
            <LuRepeat size={18} />
          </Control>
          <Control label="Rotate" onClick={() => setRotation((rotation + 90) % 360)}>
            <LuRotateCwSquare size={18} />
          </Control>
          {document.pictureInPictureEnabled && (
            <Control
              label="Small window"
              className="hidden sm:inline-flex"
              disabled={isDisabled}
              onClick={togglePictureInPicture}
            >
              <LuPictureInPicture2 size={18} />
            </Control>
          )}
          {canFullscreen && (
            <Control
              label={isFullscreen ? "Exit full screen" : "Full screen"}
              shortcut="F"
              onClick={toggleFullscreen}
            >
              {isFullscreen ? <LuMinimize size={19} /> : <LuMaximize size={19} />}
            </Control>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
