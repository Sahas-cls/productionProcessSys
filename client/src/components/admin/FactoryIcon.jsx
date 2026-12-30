import { LuFactory } from "react-icons/lu";
import { getAccent } from "../../utils/accents";

const FactoryIcon = ({ factoryId }) => (
  <span
    aria-hidden="true"
    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${getAccent(factoryId)}`}
  >
    <LuFactory size={18} />
  </span>
);

export default FactoryIcon;
