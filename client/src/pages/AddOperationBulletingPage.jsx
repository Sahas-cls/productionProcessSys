import { useState } from "react";
import { LuFileSpreadsheet, LuKeyboard } from "react-icons/lu";
import AddOpExcel from "../components/AddOpExcel";
import OperationBulleting from "../components/OperationBulleting";
import PageHeader from "../components/PageHeader";
import RequireLogin from "../components/RequireLogin";

const TABS = [
  { id: "excel", label: "Upload Excel", icon: LuFileSpreadsheet, content: AddOpExcel },
  { id: "manual", label: "Enter manually", icon: LuKeyboard, content: OperationBulleting },
];

const AddOperations = () => {
  const [active, setActive] = useState("excel");
  return (
    <div className="px-4 py-6 md:px-8">
      <PageHeader
        title="Add Operations"
        intro="Import the operations of a style, or enter them one by one"
      />
      <div className="tabs mt-6" role="group" aria-label="How to add operations">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={active === tab.id}
            className={`tab flex items-center gap-1.5 ${
              active === tab.id ? "tab-active bg-white shadow-card" : ""
            }`}
            onClick={() => setActive(tab.id)}
          >
            <tab.icon size={15} />
            {tab.label}
          </button>
        ))}
      </div>
      {/* Both stay in place, so nothing typed is lost when switching */}
      {TABS.map((tab) => (
        <div key={tab.id} hidden={active !== tab.id} className="mt-4">
          <tab.content />
        </div>
      ))}
    </div>
  );
};

const AddOperationBulletingPage = () => (
  <RequireLogin roles={["Admin", "SuperAdmin"]}>
    {() => <AddOperations />}
  </RequireLogin>
);

export default AddOperationBulletingPage;
