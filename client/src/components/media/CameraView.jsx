import { LuCameraOff, LuLoaderCircle, LuRotateCw, LuSwitchCamera } from "react-icons/lu";
import { EmptyState } from "../ui/States";

// Live picture with the buttons of the photo or video camera below it
const CameraView = ({ camera, isBusy, onCancel, badge, children }) => {
  if (camera.status === "error") {
    return (
      <EmptyState
        icon={<LuCameraOff size={22} />}
        title="The camera did not start"
        text={camera.error}
      >
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Choose a file
        </button>
        <button type="button" className="btn btn-primary" onClick={camera.start}>
          <LuRotateCw size={16} />
          Try again
        </button>
      </EmptyState>
    );
  }
  return (
    <div>
      <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-gray-950">
        <video
          ref={camera.videoRef}
          autoPlay
          playsInline
          muted
          className="h-full w-full object-contain"
        />
        {camera.status !== "on" && (
          <span className="absolute flex items-center gap-2 text-sm font-medium text-white">
            <LuLoaderCircle size={18} className="animate-spin" />
            Starting the camera
          </span>
        )}
        {badge}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="btn btn-secondary"
          disabled={isBusy || camera.status !== "on"}
          onClick={camera.switchCamera}
        >
          <LuSwitchCamera size={16} />
          Switch camera
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={isBusy}
          onClick={onCancel}
        >
          Choose a file instead
        </button>
        <div className="ml-auto flex items-center gap-2">{children}</div>
      </div>
    </div>
  );
};

export default CameraView;
