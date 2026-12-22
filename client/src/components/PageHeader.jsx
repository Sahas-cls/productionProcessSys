// Heading row at the top of a page. `children` holds the page actions.
const PageHeader = ({ title, intro, icon: Icon, children }) => (
  <div className="flex flex-wrap items-center justify-between gap-4">
    <div className="flex min-w-0 items-center gap-4">
      {Icon && (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-tone text-white shadow-sm">
          <Icon size={22} />
        </span>
      )}
      <div className="min-w-0">
        <h1 className="page-title">{title}</h1>
        {intro && <p className="mt-0.5 text-sm text-gray-500">{intro}</p>}
      </div>
    </div>
    {children}
  </div>
);

export default PageHeader;
