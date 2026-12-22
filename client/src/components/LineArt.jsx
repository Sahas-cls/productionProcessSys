const LINES = Array.from({ length: 30 }, (_, index) => index * 6);

// Decorative rosette of fine lines that turns very slowly
const LineArt = ({ className = "" }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 200 200"
    className={`line-art pointer-events-none ${className}`}
    fill="none"
    stroke="currentColor"
    strokeWidth="0.25"
  >
    {LINES.map((angle) => (
      <ellipse
        key={angle}
        cx="100"
        cy="100"
        rx="98"
        ry="42"
        transform={`rotate(${angle} 100 100)`}
      />
    ))}
  </svg>
);

export default LineArt;
