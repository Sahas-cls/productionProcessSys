import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AddCustomer from "../components/admin/AddCustomer";
import AddSeason from "../components/admin/AddSeason";
import AddStyle from "../components/admin/AddStyle";
import OperationBulleting from "../components/OperationBulleting";
import AddOperationBulletingPage from "./AddOperationBulletingPage";
import ViewOperationBulletin from "../components/ViewOperationBulleting";

const ViewOperationBulletingPage = () => {
  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          initial="hidden"
          animate="visible"
          exit="exit"
          className="w-full"
        >
          <ViewOperationBulletin />
        </motion.div>
      </AnimatePresence>
    </>
  );
};

export default ViewOperationBulletingPage;
