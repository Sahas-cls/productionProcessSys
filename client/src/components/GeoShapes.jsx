const SHAPES = ["square", "orb", "diamond", "tile", "dots", "ring"];

// Decorative outlines. The parent needs `isolate` and its own position.
const GeoShapes = () => (
  <div className="geo-shapes" aria-hidden="true">
    {SHAPES.map((shape) => (
      <i key={shape} className={`geo-${shape}`} />
    ))}
  </div>
);

export default GeoShapes;
