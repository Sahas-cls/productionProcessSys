// Heading row at the top of a page. `children` holds the page actions.
const PageHeader = ({ title, intro, children }) => (
  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
    <div className="min-w-0">
      <h1 className="page-title break-words">{title}</h1>
      {intro && <p className="mt-0.5 text-[13px] text-gray-500">{intro}</p>}
    </div>
    {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
  </div>
);

export default PageHeader;
