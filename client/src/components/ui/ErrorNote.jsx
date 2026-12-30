import { LuCircleAlert } from "react-icons/lu";

// Message inside a form or dialog about something that went wrong
const ErrorNote = ({ children }) => (
  <p
    role="alert"
    className="flex gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-[13px] text-red-700"
  >
    <LuCircleAlert size={18} className="shrink-0" />
    <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
  </p>
);

export default ErrorNote;
