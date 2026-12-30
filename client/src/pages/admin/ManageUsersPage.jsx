import ManageUsers from "../../components/ManageUsers";
import RequireLogin from "../../components/RequireLogin";

const ManageUsersPage = () => (
  <RequireLogin roles={["Admin", "SuperAdmin"]}>
    {(user) => <ManageUsers currentUser={user} />}
  </RequireLogin>
);

export default ManageUsersPage;
