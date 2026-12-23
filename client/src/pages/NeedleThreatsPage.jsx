import React, { useState, useEffect } from "react";
import PageLoader from "../components/PageLoader";
import { motion, AnimatePresence } from "framer-motion";
import AddCustomer from "../components/admin/AddCustomer";
import AddSeason from "../components/admin/AddSeason";
import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import Swal from "../utils/dialogs";
import AddNeedle from "../components/AddNeedle";
import AddThreat from "../components/AddThread";
import AddThread from "../components/AddThread";

const SeasonPage = () => {
  const navigate = useNavigate();
  const { user, loading, error } = useAuth();
  const [isNeedle, setIsNeedle] = useState(true);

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
        <div className="px-4 pt-6 sm:px-6 lg:px-8">
          <div className="tabs" role="tablist">
            {[{ label: "Needles", value: true }, { label: "Threads", value: false }].map((tab) => (
              <button
                key={tab.label}
                type="button"
                role="tab"
                aria-selected={isNeedle === tab.value}
                className={`tab ${isNeedle === tab.value ? "tab-active" : ""}`}
                onClick={() => setIsNeedle(tab.value)}
              >
                {isNeedle === tab.value && (
                  <motion.span
                    layoutId="needle-thread-tab"
                    className="absolute inset-0 rounded-lg bg-white shadow-sm"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  />
                )}
                <span className="relative">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

      <AnimatePresence mode="wait">
        <motion.div
          initial="hidden"
          animate="visible"
          exit="exit"
          className="w-full"
        >
          {isNeedle ? <AddNeedle userRole={user.userRole} /> : <AddThread />}
        </motion.div>
      </AnimatePresence>
    </>
  );
};

export default SeasonPage;
