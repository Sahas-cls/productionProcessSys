import { Link } from "react-router-dom";
import { LuSignpost } from "react-icons/lu";
import PageHeader from "../components/PageHeader";
import { EmptyState } from "../components/ui/States";

// For addresses that never had a working page of their own, but may be saved
// as a bookmark. Says where the work is done instead
const HasMovedPage = ({ title, text, to, linkLabel }) => (
  <div className="px-4 py-6 md:px-8">
    <PageHeader title={title} />
    <div className="mt-6">
      <EmptyState
        icon={<LuSignpost size={22} />}
        title="This is done on another page"
        text={text}
      >
        <Link to={to} className="btn btn-primary">
          {linkLabel}
        </Link>
      </EmptyState>
    </div>
  </div>
);

export default HasMovedPage;
