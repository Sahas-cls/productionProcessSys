import { LuCircleAlert, LuDownload, LuLoaderCircle, LuRotateCw } from "react-icons/lu";

export const MediaFailure = ({ failure, onRetry, onDownload }) => (
  <div
    role="alert"
    className="absolute inset-0 z-10 flex flex-col items-center justify-center overflow-y-auto bg-gray-950 px-6 py-4 text-center"
  >
    <LuCircleAlert size={28} className="shrink-0 text-red-400" />
    <p className="mt-3 text-base font-semibold text-white">{failure.title}</p>
    <p className="mt-1 max-w-md text-sm text-gray-300">{failure.text}</p>
    <div className="mt-4 flex flex-wrap justify-center gap-2">
      <button type="button" className="btn btn-secondary" onClick={onRetry}>
        <LuRotateCw size={16} />
        Try again
      </button>
      {failure.canDownload && (
        <button type="button" className="btn btn-secondary" onClick={onDownload}>
          <LuDownload size={16} />
          Download
        </button>
      )}
    </div>
  </div>
);

// children: shown under the text, such as a way out when it takes long
export const MediaLoading = ({ label, children }) => (
  <div
    role="status"
    // Short waits, such as a small step back, do not show it
    className="pointer-events-none absolute inset-0 z-10 flex animate-fade-in flex-col items-center justify-center gap-2 text-sm font-medium text-white [animation-delay:300ms] [animation-fill-mode:backwards]"
  >
    <span className="flex items-center gap-2 rounded-full bg-gray-950/75 px-4 py-2">
      <LuLoaderCircle size={18} className="animate-spin" />
      {label}
    </span>
    {children}
  </div>
);
