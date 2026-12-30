import { useState } from "react";
import { LuEye, LuEyeOff } from "react-icons/lu";

// Password box with a button that shows what was typed.
// Use it in a form with <FormField as={PasswordInput} />
const PasswordInput = ({ className = "", ...props }) => {
  const [isVisible, setIsVisible] = useState(false);
  return (
    <div className="relative">
      <input
        {...props}
        type={isVisible ? "text" : "password"}
        className={`${className} !pr-11`}
      />
      <button
        type="button"
        aria-label={isVisible ? "Hide password" : "Show password"}
        title={isVisible ? "Hide password" : "Show password"}
        className="icon-btn absolute right-1.5 top-1/2 -translate-y-1/2"
        onClick={() => setIsVisible(!isVisible)}
      >
        {isVisible ? <LuEyeOff size={16} /> : <LuEye size={16} />}
      </button>
    </div>
  );
};

export default PasswordInput;
