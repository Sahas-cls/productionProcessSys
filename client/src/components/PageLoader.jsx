const PageLoader = ({ label = "Loading..." }) => (
  <div
    role="status"
    className="flex min-h-[60vh] flex-col items-center justify-center gap-4 animate-fade-in"
  >
    <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
    <p className="text-sm font-medium text-gray-500">{label}</p>
  </div>
);

export default PageLoader;
