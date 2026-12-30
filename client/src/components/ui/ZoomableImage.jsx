import { useEffect, useRef, useState } from "react";
import { LuMinus, LuPlus, LuRotateCcw, LuScan, LuSquare } from "react-icons/lu";

const MAX_ZOOM = 6;
// Zoom 1 shows the whole image as large as fits
const START = { zoom: 1, x: 0, y: 0 };
// Space around the image, p-4 on both sides
const PADDING = 32;

const limit = (value, max) => Math.min(max, Math.max(-max, value));

// The image can be moved until its edge reaches the edge of the space
const moveTo = (element, zoom, x, y) => ({
  zoom,
  x: limit(x, Math.max(0, (element.clientWidth * (zoom - 1)) / 2)),
  y: limit(y, Math.max(0, (element.clientHeight * (zoom - 1)) / 2)),
});

// Keeps the given point in place. Without one, that is the middle
const zoomBy =
  (element, factor, [min, max], point) =>
  ({ zoom, x, y }) => {
    const next = Math.min(max, Math.max(min, zoom * factor));
    const box = element.getBoundingClientRect();
    const px = point ? point.clientX - box.left - box.width / 2 : 0;
    const py = point ? point.clientY - box.top - box.height / 2 : 0;
    const ratio = next / zoom;
    return moveTo(element, next, px - (px - x) * ratio, py - (py - y) * ratio);
  };

const ViewButton = ({ icon, label, ...props }) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    className="flex items-center gap-1.5 whitespace-nowrap rounded-full p-2 text-[13px] font-semibold hover:bg-paper/15 disabled:text-gray-500 disabled:hover:bg-transparent aria-pressed:bg-paper/20 sm:px-3 sm:py-1.5"
    {...props}
  >
    {icon}
    <span className="hidden sm:inline">{label}</span>
  </button>
);

// An image that fills the space it gets, with zoom and drag. Zoom with the
// buttons, the wheel, a double click, or the + - 0 (reset) and 1 (actual size)
// keys. The percentage is of the actual size of the image.
const ZoomableImage = ({ src, alt, onLoad, onError }) => {
  const ref = useRef(null);
  const drag = useRef(null);
  const [view, setView] = useState(START);
  const [isDragging, setIsDragging] = useState(false);
  const [natural, setNatural] = useState(null);
  const [space, setSpace] = useState(null);

  useEffect(() => {
    const observer = new ResizeObserver(([{ target }]) =>
      setSpace({ width: target.clientWidth, height: target.clientHeight }),
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  // Size of the whole image on screen compared with its actual size
  const fitScale =
    natural?.width && space
      ? Math.min(
          (space.width - PADDING) / natural.width,
          (space.height - PADDING) / natural.height,
        )
      : null;
  const actualZoom = fitScale > 0 ? 1 / fitScale : 1;
  const minZoom = Math.min(1, actualZoom);
  const maxZoom = Math.max(MAX_ZOOM, actualZoom);

  useEffect(() => {
    const element = ref.current;
    const range = [minZoom, maxZoom];
    // React adds wheel listeners that can't stop the page from zooming
    const handleWheel = (event) => {
      event.preventDefault();
      setView(zoomBy(element, event.deltaY < 0 ? 1.2 : 1 / 1.2, range, event));
    };
    const handleKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === "+" || event.key === "=") {
        setView(zoomBy(element, 1.5, range));
      }
      if (event.key === "-") setView(zoomBy(element, 1 / 1.5, range));
      if (event.key === "0") setView(START);
      if (event.key === "1") setView({ ...START, zoom: actualZoom });
    };
    element.addEventListener("wheel", handleWheel, { passive: false });
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      element.removeEventListener("wheel", handleWheel);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [minZoom, maxZoom, actualZoom]);

  const range = [minZoom, maxZoom];
  const isZoomed = view.zoom > 1;
  const isStart = view.zoom === 1 && view.x === 0 && view.y === 0;
  const isActual = Math.abs(view.zoom / actualZoom - 1) < 0.005;

  const stopDrag = () => {
    drag.current = null;
    setIsDragging(false);
  };

  return (
    <div className="relative h-full w-full overflow-hidden rounded-lg bg-paper">
      <div
        ref={ref}
        className={`h-full w-full touch-none select-none ${
          isZoomed ? (isDragging ? "cursor-grabbing" : "cursor-grab") : "cursor-zoom-in"
        }`}
        onDoubleClick={(event) =>
          setView(isZoomed ? START : zoomBy(ref.current, 2.5, range, event))
        }
        onPointerDown={(event) => {
          if (!isZoomed || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = {
            x: view.x - event.clientX,
            y: view.y - event.clientY,
          };
          setIsDragging(true);
        }}
        onPointerMove={(event) => {
          if (!drag.current) return;
          const { x, y } = drag.current;
          const { clientX, clientY } = event;
          setView(({ zoom }) =>
            moveTo(ref.current, zoom, x + clientX, y + clientY),
          );
        }}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          onLoad={(event) => {
            const { naturalWidth, naturalHeight } = event.currentTarget;
            setNatural({ width: naturalWidth, height: naturalHeight });
            onLoad?.(event);
          }}
          onError={onError}
          style={{
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`,
          }}
          className={`h-full w-full object-contain p-4 ${
            isDragging ? "" : "transition-transform duration-150"
          }`}
        />
      </div>
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-gray-900 p-1 text-white shadow-raised">
        <button
          type="button"
          aria-label="Zoom out"
          title="Zoom out"
          className="rounded-full p-2 hover:bg-paper/15 disabled:text-gray-500 disabled:hover:bg-transparent"
          disabled={view.zoom <= minZoom}
          onClick={() => setView(zoomBy(ref.current, 1 / 1.5, range))}
        >
          <LuMinus size={16} />
        </button>
        <span
          role="status"
          className="min-w-14 text-center text-[13px] font-semibold tabular-nums"
        >
          {Math.round(view.zoom * (fitScale ?? 1) * 100)}%
        </span>
        <button
          type="button"
          aria-label="Zoom in"
          title="Zoom in"
          className="rounded-full p-2 hover:bg-paper/15 disabled:text-gray-500 disabled:hover:bg-transparent"
          disabled={view.zoom >= maxZoom}
          onClick={() => setView(zoomBy(ref.current, 1.5, range))}
        >
          <LuPlus size={16} />
        </button>
        <span aria-hidden="true" className="mx-1 h-5 w-px bg-paper/25" />
        <ViewButton
          icon={<LuScan size={16} />}
          label="Fit to Screen"
          aria-pressed={isStart}
          onClick={() => setView(START)}
        />
        <ViewButton
          icon={<LuSquare size={16} />}
          label="Actual Size"
          aria-pressed={isActual}
          disabled={!fitScale}
          onClick={() => setView({ ...START, zoom: actualZoom })}
        />
        <ViewButton
          icon={<LuRotateCcw size={16} />}
          label="Reset Zoom"
          disabled={isStart}
          onClick={() => setView(START)}
        />
      </div>
    </div>
  );
};

export default ZoomableImage;
