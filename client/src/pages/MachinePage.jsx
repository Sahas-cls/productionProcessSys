import { useEffect } from "react";
import AddMachine from "../components/admin/AddMachine";
import PageLoader from "../components/PageLoader";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Swal from "../utils/dialogs";

const MachinePage = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      Swal.fire({
        title: "Unauthorized",
        text: "Please login to continue",
        icon: "error",
      }).then(() => navigate("/"));
    }
  }, [user, loading, navigate]);

  if (loading) return <PageLoader />;
  if (!user) return null;

  return <AddMachine userRole={user.userRole} />;
};

export default MachinePage;
