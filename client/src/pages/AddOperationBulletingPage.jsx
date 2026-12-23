import React, { useState, useEffect } from "react";
import PageLoader from "../components/PageLoader";
import { motion, AnimatePresence } from "framer-motion";
import AddCustomer from "../components/admin/AddCustomer";
import AddSeason from "../components/admin/AddSeason";
import AddStyle from "../components/admin/AddStyle";
import OperationBulleting from "../components/OperationBulleting";
import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import Swal from "../utils/dialogs";
import AddOpExcel from "../components/AddOpExcel";
import { RiFileExcel2Fill } from "react-icons/ri";
import { AiOutlineForm } from "react-icons/ai";

const AddOperationBulletingPage = () => {
  const navigate = useNavigate();
  const [screen, setScreen] = useState("excel");
  const { user, loading, error } = useAuth();

  const handleSetScreen = (screen) => {
    setScreen(screen);
  };

  useEffect(() => {
    if (!loading && !user) {
      Swal.fire({
        title: "Unauthorized",
        text: "Please login to continue",
        icon: "error",
      }).then(() => navigate("/"));
    } else if (
      !loading &&
      user &&
      user.userRole !== "Admin" &&
      user.userRole !== "SuperAdmin"
    ) {
      navigate(-1);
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
        <div className="px-4 pt-6 sm:px-6 lg:px-8">
          <div className="tabs" role="tablist">
            {[{ label: "Upload Excel", value: "excel" }, { label: "Insert Manually", value: "manual" }].map((tab) => (
              <button
                key={tab.label}
                type="button"
                role="tab"
                aria-selected={screen === tab.value}
                className={`tab ${screen === tab.value ? "tab-active" : ""}`}
                onClick={() => setScreen(tab.value)}
              >
                {screen === tab.value && (
                  <motion.span
                    layoutId="add-operation-tab"
                    className="absolute inset-0 rounded-lg bg-white shadow-sm"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  />
                )}
                <span className="relative">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
          <div className="card mx-4 my-6 min-h-[60vh] overflow-hidden sm:mx-6 lg:mx-8">
            <AnimatePresence mode="wait">
              {screen === "excel" ? (
                <motion.div
                  key="excel"
                  initial={{ y: 40, opacity: 0, scale: 0.98 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: -40, opacity: 0, scale: 0.98 }}
                  transition={{
                    type: "spring",
                    duration: "0.2",
                    stiffness: 100,
                    damping: 14,
                    mass: 0.9,
                  }}
                  className="h-full w-full"
                >
                  <AddOpExcel />
                </motion.div>
              ) : (
                <motion.div
                  key="operation"
                  initial={{ y: 40, opacity: 0, scale: 0.98 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: -40, opacity: 0, scale: 0.98 }}
                  transition={{
                    type: "spring",
                    stiffness: 100,
                    duration: "0.2",
                    damping: 14,
                    mass: 0.9,
                  }}
                  className="h-full w-full"
                >
                  <OperationBulleting />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </AnimatePresence>
    </>
  );
};

export default AddOperationBulletingPage;
