import { Link, useLocation } from "react-router-dom";
import { LuHandHelping } from "react-icons/lu";
import PageHeader from "../components/PageHeader";
import BackLink from "../components/ui/BackLink";
import { EmptyState } from "../components/ui/States";
import { formatDate } from "../utils/format";

const LIST = "/operation-bulletin/list";

// Details of one helper operation, passed along by the page before
const ViewHelperOperation = () => {
  const { state: helper } = useLocation();

  if (!helper?.helper_id) {
    return (
      <div className="px-4 py-6 md:px-8">
        <PageHeader title="Helper Operation" />
        <div className="mt-6">
          <EmptyState
            icon={<LuHandHelping size={22} />}
            title="No helper operation chosen"
            text="Open a style in the list of operations. Its helper operations are at the bottom."
          >
            <Link to={LIST} className="btn btn-primary">
              Go to Operations
            </Link>
          </EmptyState>
        </div>
      </div>
    );
  }

  const facts = [
    ["Code", helper.operation_code],
    ["SMV", helper.mc_smv],
    ["Machine type", helper.mc_type],
    ["Style", helper.style?.style_no],
    ["Created", formatDate(helper.createdAt)],
    ["Last updated", formatDate(helper.updatedAt)],
    ["Comments", helper.comments],
  ];
  return (
    <div className="px-4 py-6 md:px-8">
      <BackLink to={LIST} />
      <PageHeader
        title={helper.operation_name || "Helper Operation"}
        intro={`Helper operation ID ${helper.helper_id}`}
      />
      <dl className="card mt-6 grid max-w-3xl gap-x-6 gap-y-4 p-5 sm:grid-cols-2">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-gray-600">{label}</dt>
            <dd className="mt-0.5 font-medium text-gray-900 [overflow-wrap:anywhere]">
              {value || "N/A"}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

export default ViewHelperOperation;
