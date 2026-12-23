import React, { useEffect } from "react";
import PageLoader from "../components/PageLoader";
import { motion, AnimatePresence } from "framer-motion";
import AddCustomer from "../components/admin/AddCustomer";
import AddSeason from "../components/admin/AddSeason";
import AddStyle from "../components/admin/AddStyle";
import AddMachine from "../components/admin/AddMachine";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Swal from "../utils/dialogs";

const MachinePage = () => {
  const navigate = useNavigate();
  const { user, loading, error } = useAuth();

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
      <main className="flex-1 overflow-auto">
        <AnimatePresence mode="wait">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <AddMachine userRole={user.userRole} />
          </motion.div>
        </AnimatePresence>
      </main>
    </>
  );
};

export default MachinePage;
