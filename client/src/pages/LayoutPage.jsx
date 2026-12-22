import React from "react";
import AddFactory from "../components/admin/AddFactory";
import { motion, AnimatePresence } from "framer-motion";
import ViewLayout from "../components/ViewLayout";
import Layouts from "../components/Layouts";

const LayoutPage = () => {
  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          initial="hidden"
          animate="visible"
          exit="exit"
          className="w-full"
        >
          {/* page body */}
          <div>
            <Layouts />
          </div>
        </motion.div>
      </AnimatePresence>
    </>
  );
};

export default LayoutPage;
