import React from "react";
import AddFactory from "./admin/AddFactory";
import { motion, AnimatePresence } from "framer-motion";
import Report from "./Report";

const ReportsPage = () => {
  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          initial="hidden"
          animate="visible"
          exit="exit"
          className="w-full"
        >
          <Report />
        </motion.div>
      </AnimatePresence>
    </>
  );
};

export default ReportsPage;
