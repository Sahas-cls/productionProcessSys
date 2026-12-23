import React, { useEffect } from "react";
import AddFactory from "../components/admin/AddFactory";
import { motion, AnimatePresence } from "framer-motion";
import AddLineLayout from "../components/AddLineLayout";
import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import Swal from "../utils/dialogs";

const AddLayoutPage = () => {
  const { user, loading, error } = useAuth();
  // alert("user role: ", user.userRole);
  // console.log("auth user ====== ", user);
  const navigate = useNavigate();
  useEffect(() => {
    if (!loading) {
      if (!user) {
        Swal.fire({
          title: "Unauthorized",
          text: "Please login to continue",
          icon: "error",
        }).then(() => navigate("/"));
      } else if (user.userRole !== "Admin" && user.userRole !== "SuperAdmin") {
        Swal.fire({
          title: "Unauthorized",
          text: "You are not allowed to access this page",
          icon: "error",
        }).then(() => navigate(-1));
      }
    }
  }, [loading, user, navigate]);


  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          initial="hidden"
          animate="visible"
          exit="exit"
          className="w-full"
        >
          <AddLineLayout />
        </motion.div>
      </AnimatePresence>
    </>
  );
};

export default AddLayoutPage;
