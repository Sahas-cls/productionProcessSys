import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Swal from "../utils/dialogs";
import PageLoader from "./PageLoader";

// Shows its content once the user is known, and sends visitors to the login.
// roles: who may open the page. Others go back to where they came from.
// children: a function that gets the user
const RequireLogin = ({ roles, children }) => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const isAllowed = !roles || roles.includes(user?.userRole);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      Swal.fire({
        title: "Unauthorized",
        text: "Please login to continue",
        icon: "error",
      }).then(() => navigate("/"));
    } else if (!isAllowed) {
      Swal.fire({
        title: "Unauthorized",
        text: "You are not allowed to access this page",
        icon: "error",
      }).then(() => navigate(-1));
    }
  }, [user, loading, isAllowed, navigate]);

  if (loading) return <PageLoader />;
  return user && isAllowed ? children(user) : null;
};

export default RequireLogin;
