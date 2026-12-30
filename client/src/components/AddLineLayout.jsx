import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import {
  LuLoaderCircle,
  LuPlus,
  LuSave,
  LuTrash2,
  LuTriangleAlert,
} from "react-icons/lu";
import { useLeaveWarning } from "../hooks/useLeaveWarning";
import { useSingleSave } from "../hooks/useSingleSave";
import useStyles from "../hooks/useStyles";
import { describeError } from "../utils/apiError";
import {
  confirmDelete,
  confirmDiscard,
  toastError,
  toastSuccess,
} from "../utils/dialogs";
import PageHeader from "./PageHeader";
import BackLink from "./ui/BackLink";
import ErrorNote from "./ui/ErrorNote";
import FormField from "./ui/FormField";
import Pagination from "./ui/Pagination";
import SearchField from "./ui/SearchField";
import SearchSelect from "./ui/SearchSelect";
import Tooltip from "./ui/Tooltip";

const apiUrl = import.meta.env.VITE_API_URL;
const PAGE_SIZE = 4;

const schema = Yup.object({
  styleNo: Yup.string().required("Choose a style"),
  workstationCount: Yup.number()
    .typeError("Enter a whole number")
    .integer("Enter a whole number")
    .min(1, "Use 1 or more")
    .required("Enter how many workstations there are"),
});

const Fact = ({ label, value }) => (
  <div>
    <dt className="text-xs text-gray-600">{label}</dt>
    <dd className="mt-0.5 font-medium text-gray-900 [overflow-wrap:anywhere]">
      {value || "N/A"}
    </dd>
  </div>
);

const LayoutForm = ({ styleId = "", onCreated }) => {
  const { stylesList } = useStyles();
  const [saveError, setSaveError] = useState(null);
  const getStyle = (id) =>
    stylesList?.find(({ style_id }) => String(style_id) === String(id));

  const handleSubmit = useSingleSave(async (values) => {
    const style = getStyle(values.styleNo);
    setSaveError(null);
    if (!style?.season) {
      setSaveError("This style has no season. Add one on the Styles page first.");
      return;
    }
    try {
      const { data } = await axios.post(
        `${apiUrl}/api/layout/create-layout`,
        {
          styleNo: style.style_id,
          season: String(style.season.season_id),
          workstationCount: values.workstationCount,
        },
        { withCredentials: true },
      );
      toastSuccess("Layout created", `Style ${style.style_no}`);
      onCreated(style, data.data);
    } catch (error) {
      console.error("Layout was not created:", error);
      setSaveError(
        describeError(error, "The layout was not created. Please try again."),
      );
    }
  });

  const formik = useFormik({
    initialValues: { styleNo: styleId, workstationCount: "" },
    validationSchema: schema,
    onSubmit: handleSubmit,
  });
  const style = getStyle(formik.values.styleNo);

  return (
    <form
      noValidate
      className="card mt-6 max-w-3xl"
      onSubmit={formik.handleSubmit}
    >
      <div className="space-y-5 p-5 md:p-6">
        <div className="grid gap-x-5 gap-y-3 sm:grid-cols-2">
          <SearchField
            formik={formik}
            name="styleNo"
            label="Style"
            hint="Type a number or name"
            options={stylesList?.map(({ style_id, style_no, style_name }) => ({
              id: style_id,
              label: style_no,
              hint: style_name,
            }))}
          />
          <FormField
            formik={formik}
            name="workstationCount"
            label="Number of workstations"
            hint="They are numbered WS001, WS002 and so on"
            inputMode="numeric"
          />
        </div>
        {style && (
          <dl className="grid gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4 sm:grid-cols-3">
            <Fact label="Style name" value={style.style_name} />
            <Fact label="Description" value={style.style_description} />
            <Fact label="Season" value={style.season?.season} />
          </dl>
        )}
        {saveError && <ErrorNote>{saveError}</ErrorNote>}
      </div>
      <div className="flex justify-end gap-2 rounded-b-xl border-t border-gray-200 bg-gray-50 px-5 py-3">
        <button
          type="button"
          className="btn btn-secondary"
          disabled={!formik.dirty || formik.isSubmitting}
          onClick={() => formik.resetForm()}
        >
          Reset
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={formik.isSubmitting || !stylesList}
        >
          {formik.isSubmitting && (
            <LuLoaderCircle size={16} className="animate-spin" />
          )}
          {formik.isSubmitting ? "Creating..." : "Create Layout"}
        </button>
      </div>
    </form>
  );
};

const toEntry = ({ workstation_id, workstation_no }) => ({
  id: workstation_id,
  number: workstation_no || "",
  operations: [],
  // What the server has
  savedAs: toText(workstation_no || "", []),
});

const toText = (number, operations) =>
  JSON.stringify([number.trim(), operations.map(({ subOp }) => subOp?.sub_operation_id)]);
const isChanged = ({ number, operations, savedAs }) =>
  toText(number, operations) !== savedAs;

const getProblem = ({ number, operations }) => {
  if (!number.trim()) return "Enter a workstation number.";
  if (operations.some(({ subOp }) => !subOp)) {
    return "Choose an operation in every row, or remove the row.";
  }
};

const WorkstationCard = ({
  workstation,
  subOperations,
  isBusy,
  error,
  onChange,
  onSave,
  onDelete,
}) => {
  const { id, number, operations } = workstation;
  const changed = isChanged(workstation);
  return (
    <section className="card">
      <header className="flex flex-wrap items-center gap-3 border-b border-gray-200 px-5 py-3">
        <label
          htmlFor={`ws-${id}`}
          className="text-sm font-semibold text-gray-900"
        >
          Workstation
        </label>
        <input
          id={`ws-${id}`}
          type="text"
          className="form-input !w-32"
          value={number}
          disabled={isBusy}
          onChange={(event) => onChange({ number: event.target.value })}
        />
        {changed && (
          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
            Not saved
          </span>
        )}
        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={isBusy || !changed}
            onClick={onSave}
          >
            {isBusy ? (
              <LuLoaderCircle size={16} className="animate-spin" />
            ) : (
              <LuSave size={16} />
            )}
            Save
          </button>
          <Tooltip label="Delete workstation">
            <button
              type="button"
              className="icon-btn icon-btn-danger p-2"
              aria-label={`Delete workstation ${number}`}
              disabled={isBusy}
              onClick={onDelete}
            >
              <LuTrash2 size={16} />
            </button>
          </Tooltip>
        </div>
      </header>
      <div className="space-y-3 px-5 py-4">
        {operations.map(({ key, subOp }, index) => (
          <div key={key} className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <SearchSelect
                aria-label={`Operation ${index + 1} of ${number}`}
                placeholder="Search operations"
                disabled={isBusy}
                value={subOp?.sub_operation_id ?? ""}
                options={subOperations.map((option) => ({
                  id: option.sub_operation_id,
                  label: option.sub_operation_name,
                  hint: [
                    option.sub_operation_number,
                    option.machine_type,
                    `SMV ${option.smv ?? "N/A"}`,
                  ]
                    .filter(Boolean)
                    .join(" · "),
                  subOp: option,
                }))}
                onChange={(_, option) =>
                  onChange({
                    operations: operations.map((entry) =>
                      entry.key === key
                        ? { ...entry, subOp: option?.subOp ?? null }
                        : entry,
                    ),
                  })
                }
              />
              {subOp && (
                <p className="mt-1 text-gray-600">
                  Number {subOp.sub_operation_number || "N/A"} · Machine type{" "}
                  {subOp.machine_type || "N/A"} · SMV {subOp.smv ?? "N/A"}
                </p>
              )}
            </div>
            <Tooltip label="Remove operation">
              <button
                type="button"
                className="icon-btn icon-btn-danger p-2"
                aria-label={`Remove operation ${index + 1} of ${number}`}
                disabled={isBusy}
                onClick={() =>
                  onChange({
                    operations: operations.filter((entry) => entry.key !== key),
                  })
                }
              >
                <LuTrash2 size={16} />
              </button>
            </Tooltip>
          </div>
        ))}
        {!operations.length && (
          <p className="text-gray-600">No operations assigned yet</p>
        )}
        <button
          type="button"
          className="btn btn-tint btn-sm"
          disabled={isBusy}
          onClick={() =>
            onChange({
              operations: [
                ...operations,
                { key: crypto.randomUUID?.() ?? `${Date.now()}`, subOp: null },
              ],
            })
          }
        >
          <LuPlus size={14} />
          Add operation
        </button>
        {error && <ErrorNote>{error}</ErrorNote>}
      </div>
    </section>
  );
};

const WorkstationEditor = ({ style, created, onUnsaved }) => {
  const [workstations, setWorkstations] = useState(() =>
    created.workStations.map(toEntry),
  );
  const [errors, setErrors] = useState({});
  // Id of the workstation that is saved or deleted, or "all"
  const [busy, setBusy] = useState(null);
  const [page, setPage] = useState(1);

  const changed = workstations.filter(isChanged);
  const hasChanges = changed.length > 0;
  useLeaveWarning(hasChanges);
  useEffect(() => onUnsaved(hasChanges), [hasChanges, onUnsaved]);

  const pageCount = Math.max(1, Math.ceil(workstations.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const update = (id, values) =>
    setWorkstations((list) =>
      list.map((entry) => (entry.id === id ? { ...entry, ...values } : entry)),
    );

  // Returns true when it worked
  const saveOne = async (workstation) => {
    const { id, number, operations } = workstation;
    const problem = getProblem(workstation);
    setErrors((all) => ({ ...all, [id]: problem }));
    if (problem) return false;
    try {
      await axios.put(
        `${apiUrl}/api/workstations/createWorkstation/${id}`,
        {
          workstation_id: id,
          workstation_no: number.trim(),
          operations: operations.map(({ subOp }) => ({
            sub_operation_id: String(subOp.sub_operation_id),
            operation_no: subOp.sub_operation_number,
            operation_name: subOp.sub_operation_name,
            machine_type: subOp.machine_type,
            smv: subOp.smv,
          })),
        },
        { withCredentials: true },
      );
      update(id, { savedAs: toText(number, operations) });
      return true;
    } catch (error) {
      console.error("Workstation was not saved:", error);
      setErrors((all) => ({
        ...all,
        [id]: describeError(
          error,
          "The workstation was not saved. Please try again.",
        ),
      }));
      return false;
    }
  };

  const save = useSingleSave(async (list, busyId) => {
    setBusy(busyId);
    const failed = [];
    for (const workstation of list) {
      if (!(await saveOne(workstation))) failed.push(workstation);
    }
    setBusy(null);
    const saved = list.length - failed.length;
    if (failed.length) {
      setPage(
        Math.floor(workstations.indexOf(failed[0]) / PAGE_SIZE) + 1,
      );
      toastError(
        "Not everything was saved",
        `${saved} of ${list.length} workstations were saved. The others show what is wrong.`,
      );
    } else {
      toastSuccess(
        list.length === 1
          ? `Workstation ${list[0].number} saved`
          : `${saved} workstations saved`,
      );
    }
  });

  const handleDelete = async ({ id, number }) => {
    const isConfirmed = await confirmDelete(
      "Delete this workstation?",
      "It is removed from the new layout. This can't be undone.",
      { record: number, confirmText: "Delete workstation" },
    );
    if (!isConfirmed) return;
    setBusy(id);
    try {
      await axios.delete(`${apiUrl}/api/workstations/deleteWS/${id}`, {
        withCredentials: true,
      });
      setWorkstations((list) => list.filter((entry) => entry.id !== id));
      toastSuccess("Workstation deleted", number);
    } catch (error) {
      console.error("Workstation was not deleted:", error);
      toastError(
        "Workstation not deleted",
        describeError(error, "Please try again."),
      );
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-600">
          <span className="font-semibold text-gray-900">
            {workstations.length}{" "}
            {workstations.length === 1 ? "workstation" : "workstations"}
          </span>
          {hasChanges && `, ${changed.length} not saved`}
        </p>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!hasChanges || Boolean(busy)}
          onClick={() => save(changed, "all")}
        >
          {busy === "all" ? (
            <LuLoaderCircle size={16} className="animate-spin" />
          ) : (
            <LuSave size={16} />
          )}
          Save all changes
        </button>
      </div>
      {!created.subOperations?.length && (
        <p className="mt-4 flex gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-gray-800">
          <LuTriangleAlert size={18} className="shrink-0 text-amber-600" />
          Style {style.style_no} has no sub-operations yet, so there is nothing
          to assign.
        </p>
      )}
      <div className="mt-4 space-y-4">
        {workstations
          .slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
          .map((workstation) => (
            <WorkstationCard
              key={workstation.id}
              workstation={workstation}
              subOperations={created.subOperations ?? []}
              isBusy={busy === "all" || busy === workstation.id}
              error={errors[workstation.id]}
              onChange={(values) => {
                update(workstation.id, values);
                setErrors((all) => ({ ...all, [workstation.id]: undefined }));
              }}
              onSave={() => save([workstation], workstation.id)}
              onDelete={() => handleDelete(workstation)}
            />
          ))}
      </div>
      <Pagination page={current} pageCount={pageCount} onChange={setPage} />
    </div>
  );
};

// First the layout is created, then its workstations get their operations
const AddLineLayout = ({ styleId }) => {
  // { style, data } once the layout exists
  const [layout, setLayout] = useState(null);
  const [hasUnsaved, setHasUnsaved] = useState(false);

  return (
    <div className="px-4 py-6 md:px-8">
      <BackLink to="/operation-bulletin/list" />
      <PageHeader
        title={layout ? `Layout of ${layout.style.style_no}` : "Create Layout"}
        intro={
          layout
            ? "Choose the operations of each workstation"
            : "Set up the production line of a style"
        }
      >
        {layout && (
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={async () => {
                if (hasUnsaved && !(await confirmDiscard())) return;
                setHasUnsaved(false);
                setLayout(null);
              }}
            >
              <LuPlus size={16} />
              Create another
            </button>
            {!hasUnsaved && (
              <Link
                to={`/bulletin/${layout.style.style_id}`}
                className="btn btn-secondary"
              >
                Open bulletin
              </Link>
            )}
          </>
        )}
      </PageHeader>
      {layout ? (
        <WorkstationEditor
          style={layout.style}
          created={layout.data}
          onUnsaved={setHasUnsaved}
        />
      ) : (
        <LayoutForm
          styleId={styleId}
          onCreated={(style, data) => setLayout({ style, data })}
        />
      )}
    </div>
  );
};

export default AddLineLayout;
