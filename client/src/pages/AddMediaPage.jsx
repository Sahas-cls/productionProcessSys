import React from "react";
import AddFactory from "../components/admin/AddFactory";
import { motion, AnimatePresence } from "framer-motion";
import AddLineLayout from "../components/AddLineLayout";
import AddMedia from "../components/AddMedia";

const AddMediaPage = () => {

  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          initial="hidden"
          animate="visible"
          exit="exit"
          className="w-full"
        >
          <AddMedia />
        </motion.div>
      </AnimatePresence>
    </>
  );
};

export default AddMediaPage;
