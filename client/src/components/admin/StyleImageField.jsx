import { useEffect, useRef, useState } from "react";
import { LuImagePlus, LuRefreshCw, LuTrash2 } from "react-icons/lu";
import StyleImage from "./StyleImage";

// The server refuses anything else
const TYPES = [".jpg", ".jpeg", ".png", ".gif"];
const MAX_SIZE = 5 * 1024 * 1024;

const getProblem = ({ name, type, size }) => {
  if (
    !TYPES.some((extension) => name.toLowerCase().endsWith(extension)) ||
    !/jpeg|jpg|png|gif/.test(type)
  ) {
    return "Choose a JPG, PNG or GIF image";
  }
  return size > MAX_SIZE ? "Choose an image of 5 MB or less" : null;
};

// One image of a style. value: { url, file } or null. A saved image has no file.
const StyleImageField = ({ label, name, value, onChange }) => {
  const input = useRef(null);
  const [problem, setProblem] = useState(null);
  const [isOver, setIsOver] = useState(false);
  const preview = value?.file ? value.url : null;

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const choose = (file) => {
    if (!file) return;
    const reason = getProblem(file);
    setProblem(reason);
    if (!reason) onChange({ file, url: URL.createObjectURL(file) });
  };

  const dropProps = {
    onDragOver: (event) => {
      event.preventDefault();
      setIsOver(true);
    },
    onDragLeave: () => setIsOver(false),
    onDrop: (event) => {
      event.preventDefault();
      setIsOver(false);
      choose(event.dataTransfer.files[0]);
    },
  };

  return (
    <div role="group" aria-label={label}>
      <p className="mb-1.5 text-sm font-medium text-gray-700">{label}</p>
      <input
        ref={input}
        id={name}
        type="file"
        hidden
        accept={TYPES.join(",")}
        onChange={(event) => {
          choose(event.target.files[0]);
          // Choosing the same file again has to work after it was removed
          event.target.value = "";
        }}
      />
      {value ? (
        <div
          {...dropProps}
          className={`overflow-hidden rounded-lg border ${
            isOver ? "border-blue-600" : "border-gray-300"
          }`}
        >
          <div className="aspect-[4/3]">
            <StyleImage
              key={value.url}
              images={[{ id: value.url, url: value.url }]}
              alt={label}
            />
          </div>
          <div className="flex gap-2 border-t border-gray-200 bg-gray-50 p-2">
            <button
              type="button"
              className="btn btn-secondary btn-sm flex-1"
              onClick={() => input.current.click()}
            >
              <LuRefreshCw size={14} />
              Replace
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm flex-1 !text-red-600"
              onClick={() => {
                setProblem(null);
                onChange(null);
              }}
            >
              <LuTrash2 size={14} />
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          {...dropProps}
          className={`flex aspect-[4/3] w-full flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed px-3 text-center transition-colors duration-150 hover:border-blue-600 hover:bg-blue-50 ${
            isOver ? "border-blue-600 bg-blue-50" : "border-control bg-gray-50"
          }`}
          onClick={() => input.current.click()}
        >
          <LuImagePlus size={26} className="mb-1 text-blue-600" />
          <span className="text-sm font-semibold text-blue-700">
            Choose an image
          </span>
          <span className="text-[13px] text-gray-600">or drop it here</span>
        </button>
      )}
      <p
        role={problem ? "alert" : undefined}
        className={`mt-1.5 text-[13px] ${
          problem ? "font-medium text-red-600" : "text-gray-500"
        }`}
      >
        {problem ?? "JPG, PNG or GIF, up to 5 MB"}
      </p>
    </div>
  );
};

export default StyleImageField;
