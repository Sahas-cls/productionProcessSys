import { useEffect, useRef, useState } from "react";
import fixWebmDuration from "webm-duration-fix";
import { LuCircle, LuSquare } from "react-icons/lu";
import { useCamera } from "../../hooks/useCamera";
import { toastError } from "../../utils/dialogs";
import { formatLength } from "../../utils/format";
import CameraView from "./CameraView";

const QUALITIES = {
  low: { label: "Low quality", kilobits: 3000 },
  medium: { label: "Medium quality", kilobits: 5000 },
  high: { label: "High quality", kilobits: 8000 },
};

// MP4 plays on the most devices
const getMimeType = () =>
  [
    "video/mp4;codecs=h264,mp4a.40.2",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ].find((type) => MediaRecorder.isTypeSupported(type)) ?? "video/webm";

const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

// Records a video. onCapture gets the recording
const VideoCamera = ({ quality, onQuality, onCapture, onRecording, onCancel }) => {
  const camera = useCamera({ audio: true });
  const { start } = camera;
  const recorderRef = useRef(null);
  const isWantedRef = useRef(true);
  const [seconds, setSeconds] = useState(null);
  const isRecording = seconds !== null;

  useEffect(() => {
    isWantedRef.current = true;
    start();
    return () => {
      isWantedRef.current = false;
      if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    };
    // Only when the camera opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isRecording) return;
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [isRecording]);

  const fail = (error) => {
    console.error("The video was not recorded:", error);
    setSeconds(null);
    onRecording(false);
    toastError("Video not recorded", "Please try again.");
  };

  const record = () => {
    const chunks = [];
    try {
      const recorder = new MediaRecorder(camera.streamRef.current, {
        mimeType: getMimeType(),
        videoBitsPerSecond:
          QUALITIES[quality].kilobits * 1000 * (isMobile ? 0.7 : 1),
        audioBitsPerSecond: 128000,
      });
      recorder.ondataavailable = ({ data }) => data?.size && chunks.push(data);
      recorder.onerror = ({ error }) => fail(error);
      recorder.onstop = async () => {
        if (!isWantedRef.current) return;
        if (!chunks.length) return fail(new Error("Nothing was recorded"));
        let video = new Blob(chunks, { type: recorder.mimeType || "video/webm" });
        // Recordings in this format don't know how long they are
        if (video.type.includes("webm")) {
          video = await fixWebmDuration(video).catch(() => video);
        }
        camera.stop();
        onRecording(false);
        onCapture(video);
      };
      recorder.start(1000);
      recorderRef.current = recorder;
      setSeconds(0);
      onRecording(true);
    } catch (error) {
      fail(error);
    }
  };

  return (
    <CameraView
      camera={camera}
      isBusy={isRecording}
      onCancel={onCancel}
      badge={
        isRecording && (
          <span
            role="timer"
            aria-label="Recording"
            className="absolute left-3 top-3 flex items-center gap-2 rounded-md bg-red-600 px-2.5 py-1 text-sm font-semibold tabular-nums text-white"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
            {formatLength(seconds)}
          </span>
        )
      }
    >
      <select
        aria-label="Video quality"
        value={quality}
        disabled={isRecording}
        onChange={(event) => onQuality(event.target.value)}
        className="form-input !w-auto"
      >
        {Object.entries(QUALITIES).map(([id, { label }]) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </select>
      {isRecording ? (
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => recorderRef.current.stop()}
        >
          <LuSquare size={14} className="fill-current" />
          Stop recording
        </button>
      ) : (
        <button
          type="button"
          className="btn btn-danger"
          disabled={camera.status !== "on"}
          onClick={record}
        >
          <LuCircle size={14} className="fill-current" />
          Record
        </button>
      )}
    </CameraView>
  );
};

export default VideoCamera;
