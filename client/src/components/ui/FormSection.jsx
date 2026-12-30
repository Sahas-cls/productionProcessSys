// Group of related fields. Two columns when there is room
const FormSection = ({ title, text, children, className = "sm:grid-cols-2" }) => (
  <section>
    <h3 className="drawer-section">{title}</h3>
    {text && <p className="mt-0.5 text-[13px] text-gray-600">{text}</p>}
    <div className={`mt-3 grid gap-x-5 gap-y-3 ${className}`}>{children}</div>
  </section>
);

export default FormSection;
