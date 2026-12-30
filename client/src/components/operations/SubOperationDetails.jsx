import { Link } from "react-router-dom";
import {
  LuImage,
  LuMessageSquareText,
  LuPlay,
  LuRuler,
  LuSettings2,
} from "react-icons/lu";
import { getNeedleFacts } from "../../hooks/useStyleOperations";
import { formatDate } from "../../utils/format";
import { getReferenceLink } from "../../utils/referenceLinks";
import { NeedleIcon } from "../ui/SewingIcons";

// Zero is a value, so only an empty one is "Not specified"
const isEmpty = (value) => value === null || value === undefined || value === "";

const Detail = ({ label, value, className = "" }) => (
  <div className={`min-w-0 ${className}`}>
    <dt className="text-xs text-gray-600">{label}</dt>
    <dd
      className={`mt-0.5 [overflow-wrap:anywhere] ${
        isEmpty(value) ? "text-gray-500" : "font-medium text-gray-900"
      }`}
    >
      {isEmpty(value) ? "Not specified" : value}
    </dd>
  </div>
);

const Panel = ({ title, icon, accent, action, children }) => (
  <section className="min-w-0 rounded-lg border border-gray-200 bg-white p-4">
    <div className="mb-3 flex min-h-8 items-center gap-2.5">
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${accent}`}
      >
        {icon}
      </span>
      <h4 className="min-w-0 flex-1 font-semibold text-gray-900">{title}</h4>
      {action}
    </div>
    {children}
  </section>
);

const details = "grid grid-cols-2 gap-x-6 gap-y-3";

// onTechnicalData: opens the form. Missing for users who can't edit
const SubOperationDetails = ({ subOp, styleId, onTechnicalData, onLeave }) => {
  const { machines = [], needles = [] } = subOp;
  const getMediaLink = (kind) =>
    getReferenceLink({
      kind,
      id: subOp.sub_operation_id,
      styleId,
      from: "operations",
    });
  const media = {
    state: { name: subOp.sub_operation_name },
    className: "btn btn-secondary btn-sm",
    onClick: onLeave,
  };

  return (
    <div className="grid gap-3 border-l-4 border-blue-200 bg-blue-50/50 p-3 sm:p-4 md:grid-cols-2">
      <Panel
        title="Machine information"
        icon={<LuSettings2 size={15} />}
        accent="bg-blue-50 text-blue-600"
      >
        <dl>
          <Detail label="Machine type of the sub-operation" value={subOp.machine_type} />
        </dl>
        {machines.length ? (
          machines.map((machine) => (
            <div
              key={machine.machine_id}
              className="mt-3 border-t border-gray-200 pt-3"
            >
              <h5 className="mb-2 text-xs font-semibold text-gray-700">
                Linked machine
              </h5>
              <dl className={details}>
                <Detail label="Number" value={machine.machine_no} />
                <Detail label="Name" value={machine.machine_name} />
                <Detail label="Type" value={machine.machine_type} />
                <Detail label="Brand" value={machine.machine_brand} />
                <Detail label="Location" value={machine.machine_location} />
              </dl>
            </div>
          ))
        ) : (
          <p className="mt-3 border-t border-gray-200 pt-3 text-gray-600">
            No individual machine is linked
          </p>
        )}
      </Panel>

      <Panel
        title="Needles and threads"
        icon={<NeedleIcon size={15} />}
        accent="bg-cyan-50 text-cyan-700"
      >
        <dl className={details}>
          <Detail label="Needle type" value={subOp.needle_type?.needle_type} />
          {getNeedleFacts(subOp).map(([label, value]) => (
            <Detail key={label} label={label} value={value} />
          ))}
          <Detail label="Stitches per inch" value={subOp.spi} />
          <Detail
            label="Needle 1 thread"
            value={needles[0]?.thread?.thread_category}
          />
          <Detail
            label="Needle 2 thread"
            value={needles[1]?.thread?.thread_category}
          />
          <Detail label="Bobbin thread" value={subOp.bobbin?.thread_category} />
          <Detail label="Looper thread" value={subOp.looper?.thread_category} />
        </dl>
      </Panel>

      <Panel
        title="Remarks and additional information"
        icon={<LuMessageSquareText size={15} />}
        accent="bg-amber-50 text-amber-800"
      >
        <dl className={details}>
          <Detail className="col-span-2" label="Remark" value={subOp.remark} />
          <Detail label="Sub-operation ID" value={subOp.sub_operation_id} />
          <Detail label="Created" value={formatDate(subOp.createdAt)} />
        </dl>
        <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-200 pt-3">
          <Link to={getMediaLink("videos")} {...media}>
            <LuPlay size={14} />
            Videos
          </Link>
          <Link to={getMediaLink("images")} {...media}>
            <LuImage size={14} />
            Images
          </Link>
        </div>
      </Panel>

      <Panel
        title="Technical data"
        icon={<LuRuler size={15} />}
        accent="bg-violet-50 text-violet-700"
        action={
          onTechnicalData && (
            <button
              type="button"
              className="btn btn-tint btn-sm"
              aria-label={`Edit technical data of ${subOp.sub_operation_name}`}
              onClick={onTechnicalData}
            >
              Edit
            </button>
          )
        }
      >
        <dl className={details}>
          <Detail label="Cuttable width" value={subOp.cuttable_width} />
          <Detail label="Finish width" value={subOp.finish_width} />
          <Detail label="Folder type" value={subOp.folder_type} />
          <Detail label="Needle gauge" value={subOp.needle_gauge} />
        </dl>
      </Panel>
    </div>
  );
};

export default SubOperationDetails;
