// Sewing icons in the style of the Lucide icons, which have none
const Icon = ({ size = 24, className, children }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    {children}
  </svg>
);

// Thin needle with thread through its eye
export const NeedleIcon = (props) => (
  <Icon {...props}>
    <path d="M3 21 14.5 9.5" />
    <ellipse cx="17" cy="7" rx="2" ry="4" transform="rotate(45 17 7)" />
    <path d="M17 7c-4-5-10-5-11-1s5 4 4 7" strokeWidth={1.5} />
  </Icon>
);

// Spool with a loose thread
export const ThreadSpoolIcon = (props) => (
  <Icon {...props}>
    <path d="M4 3h12M4 21h12M6 3v18M14 3v18" />
    <path d="m6 10 8-3M6 14l8-3M6 18l8-3" />
    <path d="M14 15c3 0 3 3 4.5 3S21 16.5 21 14" />
  </Icon>
);
