import { useState } from "react";
import { LuPlus } from "react-icons/lu";
import NeedleThreadList from "../components/admin/NeedleThreadList";
import NeedleThreadTabs from "../components/admin/NeedleThreadTabs";
import PageHeader from "../components/PageHeader";
import RequireLogin from "../components/RequireLogin";
import { useListFilters } from "../hooks/useListFilters";
import useNeedles from "../hooks/useNeedles";
import useThreads from "../hooks/useTreads";
import { NEEDLE_THREAD_KINDS } from "../utils/needleThread";

// filter: category of a needle type, or status of a thread
const FILTERS = { search: "", filter: "" };
const SETTINGS = { tab: "needles", page: "1" };

const NeedleThreads = () => {
  const list = useListFilters(FILTERS, SETTINGS);
  const needles = useNeedles();
  const threads = useThreads();
  // {} for a new record, { record } to edit one
  const [form, setForm] = useState(null);

  // The address can hold anything
  const tab = NEEDLE_THREAD_KINDS[list.state.tab] ? list.state.tab : "needles";
  const kind = NEEDLE_THREAD_KINDS[tab];
  const lists = {
    needles: {
      records: needles.needleList,
      isLoading: needles.isLoading,
      error: needles.needleErrors,
      onRefresh: needles.refreshNeedle,
    },
    threads: {
      records: threads.threadList,
      isLoading: threads.isLoading,
      error: threads.treadErrors,
      onRefresh: threads.refreshThreads,
    },
  };

  return (
    <div className="px-4 py-6 md:px-8">
      <PageHeader
        title="Needles & Threads"
        intro="Needle types and thread categories used by operations"
      >
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setForm({})}
        >
          <LuPlus size={18} />
          Add {kind.title}
        </button>
      </PageHeader>

      <NeedleThreadTabs
        value={tab}
        lists={lists}
        onChange={(id) => {
          if (id !== tab) list.update({ ...FILTERS, tab: id, page: "1" });
        }}
      />

      <NeedleThreadList
        key={tab}
        kind={kind}
        {...lists[tab]}
        list={list}
        form={form}
        onForm={setForm}
      />
    </div>
  );
};

const NeedleThreatsPage = () => (
  <RequireLogin>{() => <NeedleThreads />}</RequireLogin>
);

export default NeedleThreatsPage;
