import React, { useState, useMemo, useEffect, useRef } from "react";
import { IoSearchSharp } from "react-icons/io5";
import { IoMdAdd } from "react-icons/io";
import { MdModeEditOutline, MdDeleteForever } from "react-icons/md";
import { motion, AnimatePresence } from "framer-motion";
import { FaEdit, FaPlusCircle } from "react-icons/fa";
import { useFormik } from "formik";
import * as yup from "yup";
import axios from "axios";
import swal from "../../utils/dialogs";
import useCustomer from "../../hooks/useCustomer.js";
import useSeasons from "../../hooks/useSeasons.js";
import Swal from "../../utils/dialogs";
import { useNavigate } from "react-router-dom";

const AddSeason = ({ userRole }) => {
  const [isAddFactory, setIsAddFactory] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [editingSeasonId, setEditingSeasonId] = useState(null);
  const [serverMessage, setServerMessage] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [seasons, setSeasons] = useState([]);
  const [loading, setLoading] = useState(false);
  const apiUrl = import.meta.env.VITE_API_URL;
  const { customerList, refresh } = useCustomer();
  const { seasonsList, seasonRefresh } = useSeasons();
  const [searchTerm, setSearchTerm] = useState("");
  const [searchTimeout, setSearchTimeout] = useState(null);
  const [customerSearchKey, setCustomerSearchKey] = useState(null);
  const [isCusSuggest, setIsCusSuggest] = useState(false);
  const navigate = useNavigate();
  const wrapperRef = useRef(null);
  // const [customerSearch, setCustomerSearch] =

  // Memoized filtered seasons based on search term
  const filteredSeasons = useMemo(() => {
    if (!searchTerm) return seasonsList;

    return seasonsList.filter(
      (season) =>
        season.customer?.customer_name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        season.season?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        season.season_id?.toString().includes(searchTerm),
    );
  }, [seasonsList, searchTerm]);

  // One group per customer, A-Z; seasons keep the server order (newest first)
  const customerGroups = useMemo(() => {
    const groups = new Map();

    (filteredSeasons || []).forEach((season) => {
      if (!groups.has(season.customer_id)) {
        groups.set(season.customer_id, {
          customerId: season.customer_id,
          name: season.customer?.customer_name || "N/A",
          seasons: [],
        });
      }
      groups.get(season.customer_id).seasons.push(season);
    });

    return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [filteredSeasons]);

  const canManage = userRole === "Admin" || userRole === "SuperAdmin";

  // Improved search function with debounce
  const handleSearch = (e) => {
    const value = e.target.value;

    // Clear previous timeout if exists
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    // Set new timeout
    setSearchTimeout(
      setTimeout(() => {
        setSearchTerm(value);
      }, 300), // 300ms debounce delay
    );
  };

  // Clean up timeout on component unmount
  useEffect(() => {
    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [searchTimeout]);

  // customer select section outside click event catcher
  useEffect(() => {
    const handleClickOutside = (e) => {
      // alert("clicking outside");
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsCusSuggest(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Animation variants with full transition definitions
  const containerVariants = {
    hidden: {
      opacity: 0,
      height: 0,
      transition: {
        duration: 0.3,
        ease: "easeInOut",
        when: "afterChildren",
      },
    },
    visible: {
      opacity: 1,
      height: "auto",
      transition: {
        duration: 0.3,
        ease: "easeInOut",
        staggerChildren: 0.1,
        when: "beforeChildren",
      },
    },
    exit: {
      opacity: 0,
      height: 0,
      transition: {
        duration: 0.3,
        ease: "easeInOut",
        when: "beforeChildren",
      },
    },
  };

  const formVariants = {
    hidden: {
      y: -20,
      opacity: 0,
      transition: {
        duration: 0.2,
        ease: "easeIn",
      },
    },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.3,
        ease: "easeOut",
      },
    },
    exit: {
      y: -20,
      opacity: 0,
      transition: {
        duration: 0.2,
        ease: "easeIn",
      },
    },
  };

  const buttonVariants = {
    hover: {
      scale: 1.05,
      transition: {
        duration: 0.2,
      },
    },
    tap: {
      scale: 0.98,
      transition: {
        duration: 0.1,
      },
    },
  };

  // Validation schema
  const validationSchema = yup.object({
    customer: yup.string().required("Customer is required"),
    seasons: yup
      .array()
      .of(
        yup.object({
          name: yup.string().required("Season name is required"),
        }),
      )
      .min(1, "At least one season is required"),
  });

  const filteredCustomer = useMemo(() => {
    if (customerList && !customerSearchKey) {
      return customerList;
    }

    if (customerList) {
      return customerList.filter((value) =>
        value.customer_name
          .toLowerCase()
          .includes(customerSearchKey.toLowerCase()),
      );
    }
  }, [customerSearchKey]);

  useEffect(() => {
    // console.log("Filtered customer: ", filteredCustomer);
  }, [filteredCustomer]);

  // Formik setup
  const formik = useFormik({
    initialValues: {
      customer: "",
      seasons: [],
      currentSeason: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      // console.log(values);
      // return;
      try {
        setLoading(true);

        if (editingSeasonId) {
          // Update existing season
          const response = await axios.put(
            `${apiUrl}/api/seasons/editSeason/${editingSeasonId}`,
            {
              seasonId: editingSeasonId,
              customerId: values.customer,
              season: values.seasons[0].name,
            },
            { withCredentials: true },
          );

          if (response.status === 200) {
            setServerMessage({
              status: "success",
              message: "Season updated successfully",
            });
            swal.fire({
              title: "Success!",
              text: "Season updated successfully",
              icon: "success",
              confirmButtonText: "OK",
            });
            seasonRefresh();
            handleCancel();
          }
        } else {
          // Create new seasons
          const response = await axios.post(
            `${apiUrl}/api/seasons/createSeason`,
            {
              customerId: values.customer,
              seasons: values.seasons.map((s) => s.name),
            },
            { withCredentials: true },
          );

          if (response.status === 201) {
            setServerMessage({
              status: "success",
              message: "Seasons created successfully",
            });
            swal.fire({
              title: "Success!",
              text: "Seasons created successfully",
              icon: "success",
              confirmButtonText: "OK",
            });
            seasonRefresh();
            handleCancel();
          }
        }
      } catch (error) {
        console.error("Error saving seasons:", error);
        if (error.status === 401) {
          Swal.fire({
            title: "Unauthorized",
            text: "You don't have permission to perform this action",
            icon: "error",
          }).then(() => navigate("/"));
        }
        setServerMessage({
          status: "error",
          message: error.response?.data?.message || "Failed to save seasons",
        });
      } finally {
        setLoading(false);
      }
    },
  });

  // Add or update season
  const handleAddSeason = () => {
    if (!formik.values.currentSeason.trim()) return;

    if (editingIndex !== null) {
      // Update existing season
      const updatedSeasons = [...formik.values.seasons];
      updatedSeasons[editingIndex] = { name: formik.values.currentSeason };
      formik.setFieldValue("seasons", updatedSeasons);
      setEditingIndex(null);
    } else {
      // Add new season
      formik.setFieldValue("seasons", [
        ...formik.values.seasons,
        { name: formik.values.currentSeason },
      ]);
    }
    formik.setFieldValue("currentSeason", "");
  };

  // Edit season from form
  const handleEditSeason = (index, season) => {
    // console.log("index", index);
    formik.setFieldValue("currentSeason", formik.values.seasons[index].name);
    setEditingIndex(index);
    // console.log("season", season);
  };

  // Delete season from form
  const handleDeleteSeason = (index) => {
    const updatedSeasons = formik.values.seasons.filter((_, i) => i !== index);
    formik.setFieldValue("seasons", updatedSeasons);
    if (editingIndex === index) {
      setEditingIndex(null);
      formik.setFieldValue("currentSeason", "");
    }
  };

  // Edit season from table
  const handleEditSeasonFromTable = (season) => {
    // console.log("selected season: ", season);
    // return;
    formik.setValues({
      seasonId: season.season_id,
      customer: season.customer_id,
      seasons: [{ name: season.season }],
      currentSeason: season.season,
    });
    setCustomerSearchKey(season.customer?.customer_name || "N/A");
    setEditingIndex(0);
    setEditingSeasonId(season.season_id);
    setIsAddFactory(true);
  };

  // Handle season deletion from main table
  const handleDeleteSeasonFromTable = async (seasonId) => {
    // alert(seasonId);
    try {
      const result = await swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#6354df",
        cancelButtonColor: "#716c8e",
        confirmButtonText: "Yes, delete it!",
      });

      if (result.isConfirmed) {
        await axios.delete(`${apiUrl}/api/seasons/deleteSeason/${seasonId}`, {
          withCredentials: true,
        });
        swal.fire("Deleted!", "Season has been deleted.", "success");
        seasonRefresh();
      }
    } catch (error) {
      console.error("Error deleting season:", error);
      if (error.status === 401) {
        Swal.fire({
          title: "Unauthorized",
          text: "You don't have permission to perform this action",
          icon: "error",
        }).then(() => navigate("/"));
      }
      swal.fire("Error!", "Failed to delete season.", "error");
    }
  };

  // Reset form
  const handleCancel = () => {
    setIsAddFactory(false);
    formik.resetForm();
    setEditingIndex(null);
    setCustomerSearchKey(null);
    setEditingSeasonId(null);
    setServerMessage(null);
  };

  return (
    <div className="w-full p-4 md:p-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        {/* Search Bar */}
        <motion.div
          className="relative w-full md:w-64"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <input
            type="text"
            placeholder="Search seasons or customers..."
            className="form-input pl-10 pr-4"
            onChange={handleSearch}
          />
          <IoSearchSharp className="absolute left-3 top-3 text-gray-400" />
        </motion.div>

        {/* Add Season Button */}
        {userRole === "Admin" || userRole === "SuperAdmin" ? (
          <motion.button
            className="btn btn-primary w-full md:w-auto"
            onClick={() => {
              handleCancel();
              setIsAddFactory(!isAddFactory);
            }}
            variants={buttonVariants}
            whileHover="hover"
            whileTap="tap"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
          >
            <IoMdAdd className="text-xl" />
            {isAddFactory ? "Close Form" : "Add Season"}
          </motion.button>
        ) : (
          ""
        )}
      </div>

      {/* Form Section */}
      <AnimatePresence>
        {isAddFactory && (
          <motion.div
            className="overflow-hidden"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <motion.div
              className="card p-6 mb-8 max-w-2xl"
              variants={formVariants}
            >
              <motion.h2
                className="section-title mb-6 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                {editingSeasonId ? "Edit Season" : "Add Season"}
              </motion.h2>

              <form onSubmit={formik.handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 gap-6">
                  {/* Customer Select */}
                  <motion.div
                    className="space-y-2"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <label
                      htmlFor="customer"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Customer
                    </label>
                    <div className="relative" ref={wrapperRef}>
                      <input
                        type="text"
                        onChange={(e) => setCustomerSearchKey(e.target.value)}
                        onFocus={() => setIsCusSuggest(true)}
                        placeholder="Search by customer"
                        id="customer"
                        name="customer"
                        className={`form-input ${
                          formik.touched.customer && formik.errors.customer
                            ? "border-red-500 focus:ring-red-500"
                            : "border-gray-300 focus:ring-blue-500"
                        }`}
                        value={customerSearchKey}
                        onBlur={(e) => {
                          formik.handleBlur(e);
                          formik.setFieldTouched("customer", true);
                        }}
                      />
                      {isCusSuggest && (
                        <div className="absolute w-full rounded-b-md bg-white shadow-md border">
                          {filteredCustomer && filteredCustomer.length > 0 ? (
                            filteredCustomer.map((cus) => (
                              <div
                                className="border-b hover:bg-gray-200 cursor-pointer"
                                onClick={() => {
                                  formik.setFieldValue(
                                    "customer",
                                    cus.customer_id,
                                  );
                                  setCustomerSearchKey(cus.customer_name);
                                  setIsCusSuggest(false);
                                }}
                              >
                                <p className="p-2">{cus.customer_name}</p>
                              </div>
                            ))
                          ) : (
                            <p>There is no any customers yet</p>
                          )}
                        </div>
                      )}
                    </div>
                    {formik.touched.customer && formik.errors.customer && (
                      <div className="text-red-500 text-sm mt-1">
                        {formik.errors.customer}
                      </div>
                    )}
                  </motion.div>
                  {/* Season Input */}
                  <motion.div
                    className="space-y-2"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <label
                      htmlFor="currentSeason"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Season
                    </label>
                    <div className="flex items-center gap-4">
                      <input
                        id="currentSeason"
                        name="currentSeason"
                        type="text"
                        className={`form-input ${
                          formik.touched.currentSeason &&
                          formik.errors.currentSeason
                            ? "border-red-500 focus:ring-red-500"
                            : "border-gray-300 focus:ring-blue-500"
                        }`}
                        placeholder="Enter season name"
                        value={formik.values.currentSeason}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                      />
                      <button
                        type="button"
                        onClick={handleAddSeason}
                        className="icon-btn"
                      >
                        <FaPlusCircle className="text-3xl hover:scale-110 duration-150" />
                      </button>
                    </div>
                  </motion.div>

                  {/* Seasons Table */}
                  <motion.div
                    className="mt-4"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <table className="rounded-lg shadow-md w-full overflow-hidden">
                      <thead className="table-head">
                        <tr>
                          <th className="px-4 py-2">
                            Season List
                          </th>
                          {userRole === "Admin" || userRole === "SuperAdmin" ? (
                            <th className="px-4 py-2">
                              Actions
                            </th>
                          ) : (
                            ""
                          )}
                        </tr>
                      </thead>
                      <tbody className="text-sm md:text-base">
                        {formik.values.seasons.length === 0 ? (
                          <tr>
                            <td
                              colSpan="2"
                              className="text-center text-sm md:text-base py-4 text-gray-500"
                            >
                              No seasons added yet
                            </td>
                          </tr>
                        ) : (
                          formik.values.seasons.map((season, index) => (
                            <tr
                              key={index}
                              className={`${
                                index % 2 === 0 ? "bg-white" : "bg-gray-50"
                              }`}
                            >
                              <td className="text-center border py-2 px-4">
                                {season.name}
                              </td>
                              {userRole === "Admin" ||
                              userRole === "SuperAdmin" ? (
                                <td className="text-center border py-2 px-4">
                                  <div className="flex justify-center gap-4">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleEditSeason(index, season)
                                      }
                                      className="icon-btn"
                                    >
                                      <FaEdit className="text-xl" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteSeason(index)}
                                      className="icon-btn icon-btn-danger"
                                    >
                                      <MdDeleteForever className="text-xl" />
                                    </button>
                                  </div>
                                </td>
                              ) : (
                                ""
                              )}
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                    {formik.touched.seasons && formik.errors.seasons && (
                      <div className="text-red-500 text-sm mt-2">
                        {formik.errors.seasons}
                      </div>
                    )}
                  </motion.div>
                </div>

                {/* Server Message */}
                {serverMessage && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`rounded-md p-3 ${
                      serverMessage.status === "success"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {serverMessage.message}
                  </motion.div>
                )}

                {/* Form Actions */}
                <motion.div
                  className="flex justify-end space-x-4 pt-4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  <motion.button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleCancel}
                    variants={buttonVariants}
                    whileHover="hover"
                    whileTap="tap"
                    disabled={loading}
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    type="submit"
                    className="btn btn-primary"
                    variants={buttonVariants}
                    whileHover="hover"
                    whileTap="tap"
                    disabled={loading}
                  >
                    {loading
                      ? "Processing..."
                      : editingSeasonId
                        ? "Update"
                        : "Save"}
                  </motion.button>
                </motion.div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Seasons grouped by customer */}
      <motion.div
        className="card max-h-[70vh] overflow-y-auto"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        {customerGroups.length === 0 ? (
          <p className="px-6 py-4 text-center text-gray-500">
            {!seasonsList
              ? "Loading seasons..."
              : searchTerm
                ? "No matching seasons found"
                : "No seasons available"}
          </p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {customerGroups.map((group) => (
              <li
                key={group.customerId}
                className="flex flex-col gap-3 px-6 py-4 md:flex-row md:gap-6"
              >
                <div className="flex shrink-0 items-start justify-between gap-3 md:w-64 md:pt-1.5">
                  <h3 className="min-w-0 break-words text-sm font-semibold text-gray-900">
                    {group.name}
                  </h3>
                  <span className="badge shrink-0">
                    {group.seasons.length}{" "}
                    {group.seasons.length === 1 ? "season" : "seasons"}
                  </span>
                </div>

                <ul className="flex min-w-0 flex-1 flex-wrap gap-2">
                  {group.seasons.map((season) => (
                    <li
                      key={season.season_id}
                      className={`flex max-w-full items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 py-1 pl-3 ${
                        canManage ? "pr-1" : "pr-3"
                      }`}
                    >
                      <span className="min-w-0 break-words text-sm text-gray-700">
                        {season.season}
                      </span>
                      {canManage && (
                        <>
                          <button
                            type="button"
                            className="icon-btn ml-1"
                            title="Edit season"
                            aria-label={`Edit ${season.season}`}
                            onClick={() => handleEditSeasonFromTable(season)}
                          >
                            <MdModeEditOutline className="text-base" />
                          </button>
                          <button
                            type="button"
                            className="icon-btn icon-btn-danger"
                            title="Delete season"
                            aria-label={`Delete ${season.season}`}
                            onClick={() =>
                              handleDeleteSeasonFromTable(season.season_id)
                            }
                          >
                            <MdDeleteForever className="text-base" />
                          </button>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </motion.div>
    </div>
  );
};

export default AddSeason;
