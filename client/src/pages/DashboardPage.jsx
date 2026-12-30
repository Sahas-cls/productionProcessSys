import Dashboard from "../components/Dashboard";
import RequireLogin from "../components/RequireLogin";

const DashboardPage = () => (
  <RequireLogin>{(user) => <Dashboard userRole={user.userRole} />}</RequireLogin>
);

export default DashboardPage;
