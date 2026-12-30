import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { saveAs } from "file-saver";
import {
  LuChevronRight,
  LuChevronsDownUp,
  LuChevronsUpDown,
  LuFileDown,
  LuFileSpreadsheet,
  LuFileText,
  LuImages,
  LuLoaderCircle,
} from "react-icons/lu";
import { useSingleSave } from "../hooks/useSingleSave";
import { describeError } from "../utils/apiError";
import { toastError } from "../utils/dialogs";
import { getReferenceLink } from "../utils/referenceLinks";
import { saveStyleReport } from "../utils/styleReportPdf";
import PageHeader from "./PageHeader";
import ErrorNote from "./ui/ErrorNote";
import SearchSelect from "./ui/SearchSelect";
import { EmptyState, SkeletonRows } from "./ui/States";

const apiUrl = import.meta.env.VITE_API_URL;
const config = { withCredentials: true };

const plural = (count, noun) => `${count} ${noun}${count === 1 ? "" : "s"}`;
const show = (value) => (value || value === 0 ? value : "N/A");

const Fact = ({ label, children }) => (
  <div className="min-w-0">
    <dt className="text-xs text-gray-600">{label}</dt>
    <dd className="mt-0.5 font-medium text-gray-900 [overflow-wrap:anywhere]">
      {show(children)}
    </dd>
  </div>
);

const joinNames = (list, getName) => (list ?? []).map(getName).join(", ");

const SubOperation = ({ subOp, styleId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { sub_operation_id, sub_operation_name, sub_operation_number } = subOp;
  return (
    <li>
      <button
        type="button"
        aria-expanded={isOpen}
        className="flex w-full items-center gap-3 px-5 py-2.5 text-left transition-colors duration-150 hover:bg-gray-50 focus-visible:ring-inset focus-visible:ring-offset-0"
        onClick={() => setIsOpen(!isOpen)}
      >
        <LuChevronRight
          size={16}
          className={`shrink-0 text-gray-600 transition-transform duration-150 ${isOpen ? "rotate-90" : ""}`}
        />
        <span className="w-14 shrink-0 tabular-nums text-gray-600">
          {show(sub_operation_number)}
        </span>
        <span className="min-w-0 flex-1 text-sm font-medium text-gray-900 [overflow-wrap:anywhere]">
          {sub_operation_name}
        </span>
        <span className="hidden w-48 shrink-0 text-gray-700 md:block">
          {show(subOp.machine_type)}
        </span>
        <span className="w-24 shrink-0 text-right tabular-nums text-gray-700">
          SMV {show(subOp.smv)}
        </span>
      </button>
      {isOpen && (
        <div className="border-t border-gray-200 bg-gray-50 px-5 py-4 md:pl-12">
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Fact label="Machine type">{subOp.machine_type}</Fact>
            <Fact label="Needle size">{subOp.needle_count}</Fact>
            <Fact label="Thread">{subOp.thread?.thread_category}</Fact>
            <Fact label="Looper">{subOp.looper?.thread_category}</Fact>
            <Fact label="Machines">
              {joinNames(
                subOp.machines,
                (machine) => `${machine.machine_name} (${machine.machine_type})`,
              )}
            </Fact>
            {subOp.needle_types?.length > 0 && (
              <Fact label="Needle types">
                {joinNames(subOp.needle_types, ({ type }) => type)}
              </Fact>
            )}
            {subOp.needle_treads?.length > 0 && (
              <Fact label="Needle threads">
                {joinNames(subOp.needle_treads, ({ tread }) => tread)}
              </Fact>
            )}
            {subOp.needle_loopers?.length > 0 && (
              <Fact label="Needle loopers">
                {joinNames(subOp.needle_loopers, (item) => item.looper_type)}
              </Fact>
            )}
            {subOp.remark && <Fact label="Remark">{subOp.remark}</Fact>}
          </dl>
          <Link
            to={getReferenceLink({
              kind: "allMedia",
              id: sub_operation_id,
              styleId,
              from: "reports",
            })}
            state={{ name: sub_operation_name }}
            className="btn btn-sm btn-secondary mt-4"
          >
            <LuImages size={14} />
            Videos and images
          </Link>
        </div>
      )}
    </li>
  );
};

const OperationSection = ({ styleId, operation, number, isOpen, onToggle }) => {
  const subOperations = operation.subOperations ?? [];
  return (
    <section className="card overflow-hidden">
      <h3>
        <button
          type="button"
          aria-expanded={isOpen}
          className="flex w-full items-center gap-3 bg-gray-50 px-5 py-3 text-left transition-colors duration-150 hover:bg-gray-100 focus-visible:ring-inset focus-visible:ring-offset-0"
          onClick={onToggle}
        >
          <LuChevronRight
            size={18}
            className={`shrink-0 text-gray-600 transition-transform duration-150 ${isOpen ? "rotate-90" : ""}`}
          />
          <span className="section-title min-w-0 flex-1 [overflow-wrap:anywhere]">
            {number}. {operation.operation_name}
          </span>
          <span className="shrink-0 text-gray-600">
            {plural(subOperations.length, "sub-operation")}
          </span>
        </button>
      </h3>
      {isOpen &&
        (subOperations.length ? (
          <ul className="divide-y divide-gray-200 border-t border-gray-200">
            {subOperations.map((subOp) => (
              <SubOperation
                key={subOp.sub_operation_id}
                subOp={subOp}
                styleId={styleId}
              />
            ))}
          </ul>
        ) : (
          <p className="border-t border-gray-200 px-5 py-4 text-gray-600">
            No sub-operations found
          </p>
        ))}
    </section>
  );
};

const ReportView = ({ report }) => {
  const operations = report.operations ?? [];
  const [closed, setClosed] = useState([]);
  const isAllClosed = operations.length > 0 && closed.length === operations.length;

  return (
    <div className="mt-6 space-y-4">
      <div className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="section-title">Style summary report</h2>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              try {
                saveStyleReport(report);
              } catch (error) {
                console.error("Error generating PDF:", error);
                toastError("PDF not created", "Please try again.");
              }
            }}
          >
            <LuFileDown size={16} />
            Download PDF
          </button>
        </div>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Fact label="Style number">{report.style_no}</Fact>
          <Fact label="Style name">{report.style_name}</Fact>
          <Fact label="PO number">{report.po_number}</Fact>
          <Fact label="Description">{report.style_description}</Fact>
        </dl>
      </div>

      {operations.length ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <h2 className="section-title">
              {plural(operations.length, "main operation")}
            </h2>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() =>
                setClosed(isAllClosed ? [] : operations.map((_, index) => index))
              }
            >
              {isAllClosed ? (
                <LuChevronsUpDown size={14} />
              ) : (
                <LuChevronsDownUp size={14} />
              )}
              {isAllClosed ? "Expand all" : "Collapse all"}
            </button>
          </div>
          {operations.map((operation, index) => (
            <OperationSection
              key={index}
              styleId={report.style_id}
              number={index + 1}
              operation={operation}
              isOpen={!closed.includes(index)}
              onToggle={() =>
                setClosed((list) =>
                  list.includes(index)
                    ? list.filter((entry) => entry !== index)
                    : [...list, index],
                )
              }
            />
          ))}
        </>
      ) : (
        <EmptyState
          icon={<LuFileText size={22} />}
          title="No operations found"
          text="Operations appear here once they are added to this style."
        />
      )}
    </div>
  );
};

const Report = () => {
  const [styles, setStyles] = useState(null);
  const [stylesFailed, setStylesFailed] = useState(false);
  const [styleNo, setStyleNo] = useState("");
  // "report" or "sheet" while the server is working
  const [busy, setBusy] = useState(null);
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios
      .get(`${apiUrl}/api/styles/getStylesUnq`, config)
      .then(({ data }) => setStyles(data.data ?? []))
      .catch((reason) => {
        console.error("Error fetching styles:", reason);
        setStylesFailed(true);
      });
  }, []);

  const options = useMemo(
    () => styles?.map(({ style_no }) => ({ id: style_no, label: style_no })),
    [styles],
  );

  const run = useSingleSave(async (name, task, failure) => {
    setBusy(name);
    setError(null);
    try {
      await task();
    } catch (reason) {
      console.error(failure, reason);
      setError(describeError(reason, failure));
    } finally {
      setBusy(null);
    }
  });

  const showReport = () =>
    run(
      "report",
      async () => {
        setReport(null);
        const { data } = await axios.post(
          `${apiUrl}/api/styles/getStylesMo`,
          { styleNo, poNo: "" },
          config,
        );
        setReport(data.data);
      },
      "The report could not be created. Please try again.",
    );

  const downloadSheet = () =>
    run(
      "sheet",
      async () => {
        const { data } = await axios.get(
          `${apiUrl}/api/operationBulleting/generate-technical-data/${encodeURIComponent(styleNo)}`,
          { ...config, responseType: "blob" },
        );
        saveAs(data, "technical-data.xlsx");
      },
      "The technical sheet could not be created. Please try again.",
    );

  return (
    <div className="px-4 py-6 md:px-8">
      <PageHeader
        title="Reports"
        intro="Style summary and technical data of one style"
      />
      <form
        className="card mt-6 p-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (styleNo) showReport();
        }}
      >
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-full sm:w-80">
            <label
              htmlFor="report-style"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Style
            </label>
            <SearchSelect
              id="report-style"
              placeholder="Search style numbers"
              value={styleNo}
              options={options}
              onChange={(value) => {
                setStyleNo(value);
                setError(null);
              }}
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!styleNo || Boolean(busy)}
          >
            {busy === "report" ? (
              <LuLoaderCircle size={16} className="animate-spin" />
            ) : (
              <LuFileText size={16} />
            )}
            Show report
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={!styleNo || Boolean(busy)}
            onClick={downloadSheet}
          >
            {busy === "sheet" ? (
              <LuLoaderCircle size={16} className="animate-spin" />
            ) : (
              <LuFileSpreadsheet size={16} />
            )}
            Download technical sheet
          </button>
        </div>
        {(error || stylesFailed) && (
          <div className="mt-4">
            <ErrorNote>
              {error ||
                "The styles could not be loaded. Reload the page to try again."}
            </ErrorNote>
          </div>
        )}
      </form>

      {busy === "report" && (
        <div className="card mt-6 overflow-hidden">
          <SkeletonRows label="Loading the report" />
        </div>
      )}
      {report && busy !== "report" && (
        <ReportView key={report.style_id ?? report.style_no} report={report} />
      )}
      {!report && busy !== "report" && (
        <div className="mt-6">
          <EmptyState
            icon={<LuFileText size={22} />}
            title="No report yet"
            text="Choose a style to see its operations, SMV values and machines."
          />
        </div>
      )}
    </div>
  );
};

export default Report;
