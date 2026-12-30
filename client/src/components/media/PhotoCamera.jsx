import { useEffect } from "react";
import { LuCamera } from "react-icons/lu";
import { useCamera } from "../../hooks/useCamera";
import { toastError } from "../../utils/dialogs";
import CameraView from "./CameraView";

const MAX_SIZE = 5 * 1024 * 1024;

const draw = (video, scale, quality) =>
  new Promise((resolve) => {
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth * scale;
    canvas.height = video.videoHeight * scale;
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(resolve, "image/jpeg", quality);
  });

// Takes a photo. onCapture gets the image
const PhotoCamera = ({ onCapture, onCancel }) => {
  const camera = useCamera();
  const { start } = camera;

  useEffect(() => {
    start();
    // Only when the camera opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const takePhoto = async () => {
    const video = camera.videoRef.current;
    let photo = video.videoWidth ? await draw(video, 1, 0.9) : null;
    if (photo?.size > MAX_SIZE) {
      const scale = Math.min(1, 1920 / video.videoWidth, 1080 / video.videoHeight);
      photo = await draw(video, scale, 0.8);
    }
    if (!photo) {
      toastError("Photo not taken", "The camera is not ready yet. Try again.");
      return;
    }
    camera.stop();
    onCapture(photo);
  };

  return (
    <CameraView camera={camera} onCancel={onCancel}>
      <button
        type="button"
        className="btn btn-primary"
        disabled={camera.status !== "on"}
        onClick={takePhoto}
      >
        <LuCamera size={16} />
        Take photo
      </button>
    </CameraView>
  );
};

export default PhotoCamera;
