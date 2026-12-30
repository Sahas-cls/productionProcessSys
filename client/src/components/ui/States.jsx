import { LuCircleAlert, LuRotateCw } from "react-icons/lu";

export const EmptyState = ({ icon, title, text, children }) => (
  <div className="flex flex-col items-center rounded-xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-500">
      {icon}
    </span>
    <p className="mt-4 text-[15px] font-semibold text-gray-900">{title}</p>
    <p className="mt-1 max-w-sm text-[13px] text-gray-500">{text}</p>
    {children && <div className="mt-5 flex gap-2">{children}</div>}
  </div>
);

export const ErrorState = ({ title, text, onRetry }) => (
  <div
    role="alert"
    className="flex flex-col items-center rounded-xl border border-gray-200 bg-white px-6 py-14 text-center"
  >
    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
      <LuCircleAlert size={22} />
    </span>
    <p className="mt-4 text-[15px] font-semibold text-gray-900">{title}</p>
    <p className="mt-1 max-w-sm text-[13px] text-gray-500">{text}</p>
    <button type="button" className="btn btn-secondary mt-5" onClick={onRetry}>
      <LuRotateCw size={16} />
      Try again
    </button>
  </div>
);

export const SkeletonRows = ({ label }) => (
  <div role="status" aria-label={label}>
    {Array.from({ length: 5 }, (_, index) => (
      <div
        key={index}
        className="flex items-center gap-4 border-b border-gray-200 px-5 py-3 last:border-0"
      >
        <div className="skeleton h-9 w-9" />
        <div className="skeleton h-3 w-16" />
        <div className="skeleton h-3 w-48" />
      </div>
    ))}
  </div>
);

export const SkeletonGrid = ({ count = 8 }) => (
  <div
    role="status"
    aria-label="Loading"
    className="file-grid"
  >
    {Array.from({ length: count }, (_, index) => (
      <div key={index} className="card overflow-hidden">
        <div className="skeleton aspect-video rounded-none" />
        <div className="flex items-center gap-3 p-4">
          <div className="flex-1 space-y-2">
            <div className="skeleton h-3 w-3/4" />
            <div className="skeleton h-3 w-1/2" />
          </div>
        </div>
      </div>
    ))}
  </div>
);
