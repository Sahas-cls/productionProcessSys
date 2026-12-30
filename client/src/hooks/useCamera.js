import { useCallback, useEffect, useRef, useState } from "react";

const SIZE = { width: { ideal: 1280 }, height: { ideal: 720 } };

// Live picture of the device camera, for the element that gets videoRef.
// status: off | starting | on | error
export const useCamera = ({ audio = false } = {}) => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  // Tells an answer that is no longer wanted from the latest request
  const requestRef = useRef(0);
  const [facing, setFacing] = useState("environment");
  const [status, setStatus] = useState("off");
  const [error, setError] = useState("");

  const release = useCallback(() => {
    requestRef.current += 1;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const start = useCallback(
    async (nextFacing) => {
      release();
      const request = requestRef.current;
      setStatus("starting");
      setError("");
      try {
        if (!navigator.mediaDevices) {
          throw new Error("The camera only works on a secure (https) address.");
        }
        const stream = await navigator.mediaDevices
          .getUserMedia({ video: { facingMode: nextFacing, ...SIZE }, audio })
          .catch((reason) => {
            if (
              !["OverconstrainedError", "NotReadableError"].includes(reason.name)
            ) {
              throw reason;
            }
            return navigator.mediaDevices.getUserMedia({ video: true, audio });
          });
        if (request !== requestRef.current) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setStatus("on");
      } catch (reason) {
        if (request !== requestRef.current) return;
        console.error("The camera did not start:", reason);
        setError(
          reason.name === "NotAllowedError"
            ? "The browser is not allowed to use the camera. Allow it in the browser settings and try again."
            : reason.name === "NotFoundError"
              ? "No camera was found on this device."
              : reason.message || "The camera could not be started.",
        );
        setStatus("error");
      }
    },
    [audio, release],
  );

  useEffect(() => release, [release]);

  return {
    videoRef,
    streamRef,
    status,
    error,
    start: () => start(facing),
    stop: () => {
      release();
      setStatus("off");
    },
    switchCamera: () => {
      const next = facing === "user" ? "environment" : "user";
      setFacing(next);
      start(next);
    },
  };
};
