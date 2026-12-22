import React from "react";
import AddFactory from "../components/admin/AddFactory";
import { motion, AnimatePresence } from "framer-motion";
import ViewLayout from "../components/ViewLayout";

const ViewLayoutPage = () => {
  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          initial="hidden"
          animate="visible"
          exit="exit"
          className="w-full"
        >
          <ViewLayout />
        </motion.div>
      </AnimatePresence>
    </>
  );
};

export default ViewLayoutPage;
