import { useLocation, useNavigate } from "react-router-dom";
import { LuArrowLeft, LuShirt } from "react-icons/lu";
import { MdPrecisionManufacturing } from "react-icons/md";
import { MachineStatus, MachineType } from "../components/admin/MachineBadges";
import PageHeader from "../components/PageHeader";
import PrintableQRCode from "../components/PrintableQRCode";
import { EmptyState } from "../components/ui/States";
import { formatDate } from "../utils/format";
import { getQrValue } from "../utils/machines";

const Detail = ({ label, children }) => (
  <div className="min-w-0">
    <dt className="text-xs font-medium text-gray-500">{label}</dt>
    <dd className="mt-1 text-sm text-gray-900 [overflow-wrap:anywhere]">
      {children || "N/A"}
    </dd>
  </div>
);

// Styles that use the machine, through their operations
const getStyles = ({ sub_operations }) => [
  ...new Map(
    (sub_operations ?? [])
      .map(({ mainOperation }) => mainOperation?.style)
      .filter(Boolean)
      .map((style) => [style.style_id, style]),
  ).values(),
];

// Details of the machine that was chosen in the table
const ViewMachinePage = () => {
  const { state: machine } = useLocation();
  const navigate = useNavigate();

  if (!machine) {
    return (
      <div className="px-4 py-6 md:px-8">
        <EmptyState
          icon={<MdPrecisionManufacturing size={22} />}
          title="No machine chosen"
          text="Open a machine from the list to see its details."
        >
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate("/machine")}
          >
            Go to Machines
          </button>
        </EmptyState>
      </div>
    );
  }

  const styles = getStyles(machine);

  return (
    <div className="px-4 py-6 md:px-8">
      <PageHeader title={machine.machine_no} intro={machine.machine_name}>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => navigate(-1)}
        >
          <LuArrowLeft size={16} />
          Back
        </button>
      </PageHeader>

      <div className="mt-6 grid items-start gap-5 xl:grid-cols-[1fr_20rem]">
        <div className="space-y-5">
          <section className="card p-5">
            <h2 className="section-title mb-4">Machine information</h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-3">
              <Detail label="Type">
                <MachineType type={machine.machine_type} />
              </Detail>
              <Detail label="Brand">{machine.machine_brand}</Detail>
              <Detail label="Location">{machine.machine_location}</Detail>
              <Detail label="Status">
                <MachineStatus status={machine.machine_status} />
              </Detail>
              <Detail label="Purchase date">
                {formatDate(machine.purchase_date)}
              </Detail>
              <Detail label="Last service date">
                {formatDate(machine.service_date)}
              </Detail>
              {machine.breakdown_date && (
                <Detail label="Date of breakdown">
                  {formatDate(machine.breakdown_date)}
                </Detail>
              )}
              <Detail label="Supplier">{machine.supplier}</Detail>
              <Detail label="Machine ID">{machine.machine_id}</Detail>
              <Detail label="Added">{formatDate(machine.createdAt)}</Detail>
              <Detail label="Last updated">
                {formatDate(machine.updatedAt)}
              </Detail>
            </dl>
          </section>

          <section className="card p-5">
            <h2 className="section-title mb-4">
              Styles that use it ({styles.length})
            </h2>
            {styles.length > 0 ? (
              <ul className="divide-y divide-gray-200">
                {styles.map((style) => (
                  <li
                    key={style.style_id}
                    className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <LuShirt size={18} />
                    </span>
                    <div className="min-w-0 [overflow-wrap:anywhere]">
                      <p className="font-semibold text-gray-900">
                        {style.style_no} · {style.style_name}
                      </p>
                      <p className="text-gray-600">
                        {[
                          style.style_description?.trim(),
                          style.po_number && `PO ${style.po_number}`,
                          `Added ${formatDate(style.createdAt)}`,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-600">No style uses this machine yet.</p>
            )}
          </section>
        </div>

        <section className="card p-5">
          <h2 className="section-title mb-4">QR label</h2>
          <PrintableQRCode
            value={getQrValue({ ...machine, status: machine.machine_status })}
            number={machine.machine_no}
            name={machine.machine_name}
          />
        </section>
      </div>
    </div>
  );
};

export default ViewMachinePage;
