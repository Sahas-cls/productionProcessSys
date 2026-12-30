import { useState } from "react";
import axios from "axios";
import { useDropzone } from "react-dropzone";
import {
  LuFileSpreadsheet,
  LuLoaderCircle,
  LuTriangleAlert,
  LuUpload,
  LuX,
} from "react-icons/lu";
import { useLeaveWarning } from "../hooks/useLeaveWarning";
import { useSingleSave } from "../hooks/useSingleSave";
import useStyles from "../hooks/useStyles";
import { toastSuccess } from "../utils/dialogs";
import { formatFileSize } from "../utils/format";
import { trackUpload, UPLOAD_START } from "../utils/uploadProgress";
import ErrorNote from "./ui/ErrorNote";
import SearchSelect from "./ui/SearchSelect";
import UploadProgress from "./ui/UploadProgress";

const apiUrl = import.meta.env.VITE_API_URL;
const VALID_TYPES = [
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
];

const plural = (count, noun) => `${count} ${noun}${count === 1 ? "" : "s"}`;

const describeUploadError = (error) => {
  if (error.code === "ECONNABORTED") {
    return "Reading the file took too long. It may be too large.";
  }
  if (error.response?.data?.error) return error.response.data.error;
  if (error.response?.status === 413) {
    return "The file is too large. Choose a smaller one.";
  }
  return "The file could not be read. Check your connection and try again.";
};

const selectAll = (operations) =>
  operations.map(({ SubOperations }) => ({
    main: true,
    subs: SubOperations.map(() => true),
  }));

const FilePicker = ({ file, isReading, onFile, onProblem, onRemove }) => {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple: false,
    disabled: isReading,
    onDrop: (accepted, refused) => {
      const chosen = accepted[0] ?? refused[0]?.file;
      if (!chosen) return;
      const extension = chosen.name
        .substring(chosen.name.lastIndexOf("."))
        .toLowerCase();
      if (refused.length > 1) onProblem("Choose one file at a time.");
      else if (
        !VALID_TYPES.includes(chosen.type) &&
        ![".xlsx", ".xls"].includes(extension)
      ) {
        onProblem("Choose an Excel file (.xlsx or .xls).");
      } else onFile(chosen);
    },
  });

  if (file) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-gray-200 p-4">
        <LuFileSpreadsheet size={24} className="shrink-0 text-green-600" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-gray-900 [overflow-wrap:anywhere]">
            {file.name}
          </p>
          <p className="text-gray-600">{formatFileSize(file.size)}</p>
        </div>
        <button
          type="button"
          className="icon-btn p-2"
          aria-label="Remove file"
          title="Remove file"
          disabled={isReading}
          onClick={onRemove}
        >
          <LuX size={16} />
        </button>
      </div>
    );
  }
  return (
    <div
      {...getRootProps()}
      className={`flex cursor-pointer flex-col items-center rounded-xl border border-dashed px-4 py-10 text-center transition-colors duration-150 ${
        isDragActive
          ? "border-blue-600 bg-blue-50"
          : "border-control hover:border-blue-600 hover:bg-gray-50"
      }`}
    >
      <input
        {...getInputProps({
          accept: ".xlsx,.xls",
          "aria-label": "Choose an Excel file",
        })}
      />
      <LuUpload size={22} className="text-gray-600" />
      <p className="mt-2 text-gray-700">
        Drop an Excel file here or{" "}
        <span className="font-semibold text-blue-600">choose a file</span>
      </p>
      <p className="mt-0.5 text-gray-600">XLSX or XLS</p>
    </div>
  );
};

const Check = ({ isPartial = false, ...props }) => (
  <input
    type="checkbox"
    className="h-4 w-4 shrink-0 accent-blue-600"
    ref={(input) => {
      if (input) input.indeterminate = isPartial;
    }}
    {...props}
  />
);

const OperationGroup = ({ operation, selection, onChange }) => {
  const { main, subs } = selection;
  const count = subs.filter(Boolean).length;
  return (
    <section className="card overflow-hidden">
      <label className="flex cursor-pointer items-center gap-3 border-b border-gray-200 bg-gray-50 px-5 py-3">
        <Check
          checked={main}
          isPartial={main && count < subs.length}
          onChange={({ target: { checked } }) =>
            onChange({ main: checked, subs: subs.map(() => checked) })
          }
        />
        <span className="section-title min-w-0 flex-1 [overflow-wrap:anywhere]">
          {operation.MainOperation}
        </span>
        <span className="badge shrink-0">
          {count} of {subs.length}
        </span>
      </label>
      <ul className="divide-y divide-gray-200">
        {operation.SubOperations.map((subOp, index) => (
          <li key={index}>
            <label className="flex cursor-pointer items-center gap-3 px-5 py-2.5 hover:bg-gray-50">
              <Check
                checked={subs[index]}
                onChange={({ target: { checked } }) =>
                  onChange({
                    // Sub-operations are only saved with their main operation
                    main: main || checked,
                    subs: subs.map((value, position) =>
                      position === index ? checked : value,
                    ),
                  })
                }
              />
              <span className="w-14 shrink-0 tabular-nums text-gray-600">
                {subOp.OperationNo}
              </span>
              <span className="min-w-0 flex-1 text-sm font-medium text-gray-900 [overflow-wrap:anywhere]">
                {subOp.Operation}
                <span className="block text-[13px] font-normal text-gray-600 md:hidden">
                  {subOp["M/C Type"]}
                </span>
              </span>
              <span className="hidden w-44 shrink-0 text-gray-700 md:block">
                {subOp["M/C Type"] || "N/A"}
              </span>
              <span className="shrink-0 tabular-nums text-gray-700">
                SMV {subOp["MC SMV"] ?? "N/A"}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
};

// Reads the operations of a style from an Excel file. The user then chooses
// which of them are saved
const AddOpExcel = () => {
  const { stylesList } = useStyles();
  const [file, setFile] = useState(null);
  // Upload of the file that is being read
  const [progress, setProgress] = useState(null);
  const isReading = progress !== null;
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  // Answer of the server, with the operations it found
  const [result, setResult] = useState(null);
  // One { main, subs } for each main operation in the result
  const [selection, setSelection] = useState([]);
  const [styleNo, setStyleNo] = useState("");
  // What the last save did
  const [saved, setSaved] = useState(null);
  useLeaveWarning(Boolean(result));

  const reset = (nextFile) => {
    setFile(nextFile);
    setResult(null);
    setSelection([]);
    setError("");
    setSaved(null);
  };

  const readFile = useSingleSave(async () => {
    setProgress(UPLOAD_START);
    setError("");
    try {
      const formData = new FormData();
      formData.append("excelFile", file);
      const { data } = await axios.post(
        `${apiUrl}/api/operationBulleting/uploadExcel`,
        formData,
        {
          withCredentials: true,
          timeout: 30000,
          onUploadProgress: trackUpload(setProgress, file.size),
        },
      );
      if (!data.success) {
        setError(data.error || "The file could not be read.");
        return;
      }
      setResult(data);
      setSelection(selectAll(data.data));
      setStyleNo(String(data.styleId || ""));
    } catch (reason) {
      console.error("File was not read:", reason);
      setError(describeUploadError(reason));
    } finally {
      setProgress(null);
    }
  });

  const totalSub = selection.reduce((sum, { subs }) => sum + subs.length, 0);
  const selectedMain = selection.filter(({ main }) => main).length;
  const selectedSub = selection.reduce(
    (sum, { subs }) => sum + subs.filter(Boolean).length,
    0,
  );

  const save = useSingleSave(async () => {
    if (!styleNo.trim()) {
      setError("Choose the style that these operations belong to.");
      return;
    }
    setIsSaving(true);
    setError("");
    try {
      const { data } = await axios.post(
        `${apiUrl}/api/operationBulleting/saveOperations/${encodeURIComponent(styleNo.trim())}`,
        {
          operations: result.data.map((operation, index) => ({
            ...operation,
            required: selection[index].main ? "true" : "false",
            SubOperations: operation.SubOperations.map((subOp, position) => ({
              ...subOp,
              required: selection[index].subs[position] ? "true" : "false",
            })),
          })),
          fileName: result.summary.fileName,
          selectionStats: {
            totalMain: selection.length,
            totalSub,
            selectedMain,
            selectedSub,
            total: selection.length + totalSub,
            selected: selectedMain + selectedSub,
          },
        },
        { withCredentials: true },
      );
      if (!data.success) {
        setError(data.error || "The operations were not saved.");
        return;
      }
      toastSuccess("Operations saved", `Style ${data.data.style}`);
      reset(null);
      setStyleNo("");
      setSaved(data.data);
    } catch (reason) {
      console.error("Operations were not saved:", reason);
      setError(
        reason.response?.data?.error ||
          "The operations were not saved. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  });

  return (
    <div className="space-y-4">
      <div className="card space-y-4 p-5">
        <FilePicker
          file={file}
          isReading={isReading || isSaving}
          onFile={reset}
          onProblem={setError}
          onRemove={() => reset(null)}
        />
        {file && !result && (
          <button
            type="button"
            className="btn btn-primary"
            disabled={isReading}
            onClick={readFile}
          >
            {isReading && <LuLoaderCircle size={16} className="animate-spin" />}
            {isReading ? "Please wait..." : "Read operations"}
          </button>
        )}
        {progress && (
          <UploadProgress
            name={file.name}
            savingText="Reading the operations"
            {...progress}
          />
        )}
        {error && <ErrorNote>{error}</ErrorNote>}
        {saved && (
          <div
            role="status"
            className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-gray-800"
          >
            <p className="text-sm font-semibold text-gray-900">
              Style {saved.style} was updated
            </p>
            <p className="mt-0.5">
              Added {plural(saved.mainOperationsCount, "main operation")},{" "}
              {plural(saved.subOperationsCount, "sub-operation")} and{" "}
              {plural(saved.helperOperationsCount, "helper operation")}.
              {saved.skippedOperationsCount > 0 &&
                ` ${saved.skippedOperationsCount} already existed and ${saved.skippedOperationsCount === 1 ? "was" : "were"} left as ${saved.skippedOperationsCount === 1 ? "it was" : "they were"}.`}
            </p>
          </div>
        )}
      </div>

      {result && (
        <>
          <div className="card backdrop-blur-xl sticky top-[72px] z-10 flex flex-wrap items-end gap-3 p-4">
            <div className="w-full sm:w-72">
              <label
                htmlFor="excel-style"
                className="mb-1.5 block font-medium text-gray-700"
              >
                Save to style
              </label>
              <SearchSelect
                allowCustom
                id="excel-style"
                value={styleNo}
                onChange={setStyleNo}
                placeholder="Search styles"
                options={stylesList?.map(({ style_id, style_no, style_name }) => ({
                  id: style_id,
                  label: style_no,
                  hint: style_name,
                }))}
              />
            </div>
            <p aria-live="polite" className="pb-2.5 text-gray-600">
              {selectedMain} of {plural(selection.length, "main operation")},{" "}
              {selectedSub} of {plural(totalSub, "sub-operation")}
            </p>
            <div className="ml-auto flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSelection(selectAll(result.data))}
              >
                Select all
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  setSelection((all) =>
                    all.map(({ subs }) => ({
                      main: false,
                      subs: subs.map(() => false),
                    })),
                  )
                }
              >
                Select none
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!selectedMain || isSaving}
                onClick={save}
              >
                {isSaving && (
                  <LuLoaderCircle size={16} className="animate-spin" />
                )}
                {isSaving ? "Saving..." : "Save selected"}
              </button>
            </div>
          </div>
          {!result.data.length && (
            <p className="flex gap-2 text-gray-700">
              <LuTriangleAlert size={16} className="shrink-0 text-amber-600" />
              No operations were found in this file.
            </p>
          )}
          {result.data.map((operation, index) => (
            <OperationGroup
              key={index}
              operation={operation}
              selection={selection[index]}
              onChange={(value) =>
                setSelection((all) =>
                  all.map((entry, position) =>
                    position === index ? value : entry,
                  ),
                )
              }
            />
          ))}
        </>
      )}
    </div>
  );
};

export default AddOpExcel;
