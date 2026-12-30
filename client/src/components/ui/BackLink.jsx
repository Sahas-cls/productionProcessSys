import { LuArrowLeft } from "react-icons/lu";
import { useNavigate } from "react-router-dom";

// Goes back to the page before. A page that was opened directly has none, so
// then it goes to `to`, with `state`
const BackLink = ({ to, state, children = "Back" }) => {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      className="mb-3 inline-flex items-center gap-1.5 rounded text-sm font-semibold text-gray-600 transition-colors duration-150 hover:text-blue-700"
      onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate(to, { state }))}
    >
      <LuArrowLeft size={16} />
      {children}
    </button>
  );
};

export default BackLink;
