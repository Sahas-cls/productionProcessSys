import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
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

  if (loading)
    return (
      <PageLoader />
    );
  if (!user) return null;

  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          key="add-style"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.3 }}
          className="w-full"
        >
          <AddStyle userRole={user.userRole} />
        </motion.div>
      </AnimatePresence>
    </>
  );
};

export default StylePage;
