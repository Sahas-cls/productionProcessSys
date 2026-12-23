import React, { useEffect } from "react";
import PageLoader from "../../components/PageLoader";
import { motion, AnimatePresence } from "framer-motion";
import AddCustomer from "../../components/admin/AddCustomer";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import Swal from "../../utils/dialogs";
import ManageUsers from "../../components/ManageUsers";

const ManageUsersPage = () => {
  const navigate = useNavigate();
  const { user, loading, error } = useAuth();
  // console.log("user ========= user: ", user);

  useEffect(() => {
    if (!loading && !user) {
      Swal.fire({
        title: "Unauthorized",
        text: "Please login to continue",
        icon: "error",
      }).then(() => navigate("/"));
    }
  }, [user, loading, navigate]);

  if (loading) {
    return <PageLoader />;
  }

  if (!user) {
    return null;
  }

  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          initial="hidden"
          animate="visible"
          exit="exit"
          className="w-full"
        >
          {/* <AddCustomer userRole={user.userRole} /> */}
          <ManageUsers userRole={user.userRole} />
        </motion.div>
      </AnimatePresence>
    </>
  );
};

export default ManageUsersPage;
