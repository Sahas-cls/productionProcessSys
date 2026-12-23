import React, { useEffect } from "react";
import PageLoader from "../components/PageLoader";
import AddFactory from "../components/admin/AddFactory";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../hooks/useAuth";
import Swal from "../utils/dialogs";
import { useNavigate } from "react-router-dom";
import AddTechnicalData from "../components/technicalDataPage/AddTechnicalData";

const AddTechnicalDataPage = () => {
  const { user, loading, error } = useAuth();
  const navigate = useNavigate();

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
          className="w-full p-4"
        >
          <AddTechnicalData userRole={user.userRole} />
        </motion.div>
      </AnimatePresence>
    </>
  );
};

export default AddTechnicalDataPage;
