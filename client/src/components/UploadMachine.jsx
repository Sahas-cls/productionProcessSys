import { useState } from "react";
import axios from "axios";
import {
  LuCircleAlert,
  LuCircleCheck,
  LuFileSpreadsheet,
  LuLoaderCircle,
  LuUpload,
} from "react-icons/lu";
import { useSingleSave } from "../hooks/useSingleSave";
import { formatFileSize } from "../utils/format";
import { trackUpload, UPLOAD_START } from "../utils/uploadProgress";
import Modal from "./ui/Modal";
import UploadProgress from "./ui/UploadProgress";

const apiUrl = import.meta.env.VITE_API_URL;
const MAX_SIZE = 10 * 1024 * 1024;
const TYPES = [
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
];
// Column headings the server reads
const COLUMNS = [
  "Machine serial ID*",
  "Machine Type*",
  "Machine Sub-category",
  "Brand*",
  "Machine Status*",
  "Machine Location*",
  "Machine Model No.",
  "Purchase / Rented date",
  "Last preventive service date",
];

const checkFile = ({ name, type, size }) => {
  if (!TYPES.includes(type) && !/\.xlsx?$/i.test(name)) {
    return "This is not an Excel file. Choose an .xlsx file.";
  }
  if (size > MAX_SIZE) return "This file is larger than 10 MB.";
  return null;
};

const getUploadError = (error) => {
  const { status, data } = error.response ?? {};
  if (error.code === "ECONNABORTED") {
    return "The server is taking long and may still be adding machines. Check the list before you upload the file again.";
  }
  if (!error.response) {
    return "The server could not be reached. Check your connection, then check the list before you upload the file again.";
  }
  if (status === 401) return "Your session has ended. Please log in again.";
  if (status === 413) return "This file is larger than 10 MB.";
  if (data?.error?.includes("Failed to read Excel file")) {
    return "This file could not be read. It may be damaged, protected with a password, or an older .xls file. Open it in Excel, save it as .xlsx and try again.";
  }
  return data?.error || data?.message || "The server could not process it.";
};

const Results = ({ summary, details }) => {
  const problems = [
    ...details.failed.map((row) => ({ ...row, result: "Failed", reason: row.error })),
    ...details.skipped.map((row) => ({ ...row, result: "Skipped" })),
  ];
  return (
    <div role="status">
      <dl className="grid grid-cols-3 gap-3 text-center">
        {[
          ["Added", summary.successful, "text-green-700"],
          ["Skipped", summary.skipped, "text-gray-900"],
          ["Failed", summary.failed, summary.failed ? "text-red-700" : "text-gray-900"],
        ].map(([label, count, colour]) => (
          <div key={label} className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-3">
            <dd className={`font-display text-2xl font-bold ${colour}`}>{count}</dd>
            <dt className="text-[13px] text-gray-600">{label}</dt>
          </div>
        ))}
      </dl>
      <p className="mt-3 flex items-center gap-2 text-[13px] text-gray-700">
        <LuCircleCheck size={16} className="shrink-0 text-green-700" />
        {summary.total} {summary.total === 1 ? "row" : "rows"} with a serial ID
        found in the file.
      </p>
      {problems.length > 0 && (
        <div className="mt-4 max-h-64 overflow-y-auto rounded-lg border border-gray-200">
          <table className="w-full text-left">
            <thead className="table-head sticky top-0">
              <tr>
                {["Machine", "Result", "Reason"].map((name) => (
                  <th key={name} scope="col" className="px-3 py-2">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {problems.map(({ machine_no, result, reason }, index) => (
                <tr key={index}>
                  <td className="px-3 py-2 font-medium [overflow-wrap:anywhere]">
                    {machine_no}
                  </td>
                  <td
                    className={`px-3 py-2 ${result === "Failed" ? "font-semibold text-red-700" : ""}`}
                  >
                    {result}
                  </td>
                  <td className="px-3 py-2 text-gray-600 [overflow-wrap:anywhere]">
                    {reason}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// Import of machines from an Excel file
const UploadMachine = ({ onClose, onImported }) => {
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [progress, setProgress] = useState(null);
  const isUploading = progress !== null;
  const [isDragging, setIsDragging] = useState(false);

  const chooseFile = (chosen) => {
    if (!chosen) return;
    const problem = checkFile(chosen);
    setError(problem);
    setFile(problem ? null : chosen);
  };

  const handleUpload = useSingleSave(async () => {
    setProgress(UPLOAD_START);
    setError(null);
    const data = new FormData();
    data.append("excelFile", file);
    try {
      const response = await axios.post(
        `${apiUrl}/api/machine/uploadExcel`,
        data,
        {
          withCredentials: true,
          timeout: 30000,
          onUploadProgress: trackUpload(setProgress, file.size),
        },
      );
      setResult(response.data.data);
    } catch (err) {
      console.error("Machine upload error:", err);
      setError(getUploadError(err));
    } finally {
      setProgress(null);
      // Some machines can be saved even when the answer did not arrive
      onImported();
    }
  });

  const reset = () => {
    setFile(null);
    setResult(null);
  };

  return (
    <Modal
      title="Upload machines"
      description={result ? file.name : "Adds new machines from an Excel file"}
      onClose={onClose}
      canClose={!isUploading}
      footer={
        result ? (
          <>
            <button type="button" className="btn btn-secondary" onClick={reset}>
              Upload another file
            </button>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Done
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={isUploading}
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!file || isUploading}
              onClick={handleUpload}
            >
              {isUploading ? (
                <LuLoaderCircle size={16} className="animate-spin" />
              ) : (
                <LuUpload size={16} />
              )}
              {isUploading ? "Uploading..." : "Upload"}
            </button>
          </>
        )
      }
    >
      {result ? (
        <Results {...result} />
      ) : (
        <div className="space-y-4">
          <label
            className={`flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed px-5 py-8 text-center transition-colors duration-150 focus-within:border-blue-600 hover:border-blue-600 hover:bg-blue-50 ${
              isDragging ? "border-blue-600 bg-blue-50" : "border-gray-300"
            } ${isUploading ? "pointer-events-none opacity-60" : ""}`}
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setIsDragging(false);
              chooseFile(event.dataTransfer.files[0]);
            }}
          >
            <input
              type="file"
              accept=".xlsx,.xls"
              className="sr-only"
              disabled={isUploading}
              onChange={(event) => {
                chooseFile(event.target.files[0]);
                // Allows the same file again after it was corrected
                event.target.value = "";
              }}
            />
            <LuFileSpreadsheet size={30} className="text-blue-600" />
            <span className="mt-2 text-sm font-semibold text-gray-900 [overflow-wrap:anywhere]">
              {file ? file.name : "Choose an Excel file or drop it here"}
            </span>
            <span className="text-[13px] text-gray-600">
              {file
                ? `${formatFileSize(file.size)}. Select to choose another file.`
                : ".xlsx, up to 10 MB"}
            </span>
          </label>

          {progress && (
            <UploadProgress
              name={file.name}
              savingText="Adding the machines"
              {...progress}
            />
          )}

          {error && (
            <p
              role="alert"
              className="flex gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-[13px] text-red-700"
            >
              <LuCircleAlert size={18} className="shrink-0" />
              {error}
            </p>
          )}

          <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-[13px] text-gray-700">
            <p className="font-semibold text-gray-900">What the file needs</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-5">
              <li>
                A sheet named <strong>Machines</strong>, with the headings below
                in row 1.
              </li>
              <li>
                A serial ID in every row. Rows without one, or with an empty
                first cell, are ignored.
              </li>
              <li>
                Only new machines are added. A number that already exists is
                skipped and not changed.
              </li>
              <li>
                Save an older .xls file as .xlsx first. The downloaded machine
                list has other headings and can&apos;t be uploaded.
              </li>
            </ul>
            <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Headings">
              {COLUMNS.map((name) => (
                <li
                  key={name}
                  className="rounded border border-gray-200 bg-white px-2 py-0.5 text-xs text-gray-800"
                >
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Modal>
  );
};

export default UploadMachine;
