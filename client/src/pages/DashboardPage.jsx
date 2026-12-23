import React, { useEffect } from "react";
import PageLoader from "../components/PageLoader";
import AddFactory from "../components/admin/AddFactory";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../hooks/useAuth";
import Swal from "../utils/dialogs";
import { useNavigate } from "react-router-dom";
import Dashboard from "../components/Dashboard";

const DashboardPage = () => {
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
          className="w-full"
        >
          <Dashboard />
          {/* <iframe
            src="https://m365.cloud.microsoft/chat/?titleId=T_c657806d-75ae-28fd-c55c-b7d96913c137&source=embedded-builder"
            frameborder="0"
            className="w-full"
          ></iframe> */}
        </motion.div>
      </AnimatePresence>
    </>
  );
};

export default DashboardPage;
