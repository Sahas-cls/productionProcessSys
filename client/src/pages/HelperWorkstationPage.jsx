import React from "react";
import AddFactory from "../components/admin/AddFactory";
import { motion, AnimatePresence } from "framer-motion";
import ViewWorkstations from "../components/ViewWorkstations";
import HelperWorkstations from "../components/HelperWorkstations";
import { useNavigate, useParams } from "react-router-dom";
import { LuConstruction } from "react-icons/lu";

const HelperWorkstationPage = () => {
  const navigator = useNavigate();
  const { styId, layoutId } = useParams();

  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          initial="hidden"
          animate="visible"
          exit="exit"
          className="w-full"
        >
          <div className="">
            {/* <div className="flex gap-x-2 text-blue-600 pt-2 px-8">
              <button
                className="hover:underline font-semibold disabled:cursor-not-allowed"
                onClick={() => {
                  navigator(-1);
                }}
              >
                Main operations
              </button>
              <div className="w-0.5 bg-black"></div>
              <button
                disabled={true}
                className="hover:underline font-semibold disabled:cursor-not-allowed"
                onClick={() => {
                  setCurrentPage("HO");
                  navigator(`/helper-workstation/style/:sty-001`);
                }}
              >
                Helper operations
              </button>
            </div> */}
          </div>
          <HelperWorkstations styleId={styId} />
        </motion.div>
      </AnimatePresence>
    </>
  );
};

export default HelperWorkstationPage;
