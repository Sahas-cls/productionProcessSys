import React, { useEffect, useState } from "react";
import AddFactory from "../components/admin/AddFactory";
import { motion, AnimatePresence } from "framer-motion";
import ViewWorkstations from "../components/ViewWorkstations";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

const ViewWorkstationPage = () => {
  // alert("author role: ", userRole);
  // const apiUrl = import.meta.evn.VITE_API_URL;
  const apiUrl = import.meta.env.VITE_API_URL;
  const {
    // layoutId: pLayoutId,
    // layoutId: upLayoutId,
    styleId,
    // styleNo: pStyleNo,
  } = useParams();
  const navigator = useNavigate();

  // const [layoutId, setLayoutId] = useState(upLayoutId || null);
  const [styleNo, setStyleNo] = useState(styleId || null);
  // const [currentPage, setCurrentPage] = useState("SO");
  // alert(currentPage);
  // console.log(`layout id: ${layoutId} && style no: ${styleNo}`);
  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          initial="hidden"
          animate="visible"
          exit="exit"
          className="w-full"
        >
          {/* <div className="">
            <div className="flex gap-x-2 text-blue-600 pt-2 px-8">
              <button
                className="hover:underline font-semibold disabled:cursor-not-allowed"
                disabled={true}
              >
                Main operations
              </button>
              <div className="w-0.5 bg-black"></div>
              <button
                className="hover:underline font-semibold"
                onClick={() =>
                  layoutId != ""
                    ? navigator(`/helper-workstation/${styleNo}/${layoutId}`)
                    : ""
                }
              >
                Helper operations
              </button>
            </div>
          </div> */}
          <ViewWorkstations
            styleNo={styleNo}
            setStyleNo={setStyleNo}
          />
        </motion.div>
      </AnimatePresence>
    </>
  );
};

export default ViewWorkstationPage;
