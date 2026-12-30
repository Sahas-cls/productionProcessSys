import { useEffect } from "react";
import AddStyle from "../components/admin/AddStyle";
import PageLoader from "../components/PageLoader";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Swal from "../utils/dialogs";

const StylePage = () => {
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

  return <AddStyle userRole={user.userRole} />;
};

export default StylePage;
