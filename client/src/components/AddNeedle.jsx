import React, { useState, useEffect, useMemo } from "react";
import { Form, Formik, ErrorMessage, Field } from "formik";
import { GrAdd } from "react-icons/gr";
import { IoMdClose, IoMdCreate, IoMdTrash } from "react-icons/io";
import { motion, AnimatePresence } from "framer-motion";
import * as Yup from "yup";
import axios from "axios";
import Swal from "../utils/dialogs";
import { FaSearch } from "react-icons/fa";

const AddNeedle = () => {
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingNeedle, setEditingNeedle] = useState(null);
  const [needles, setNeedles] = useState([]);
  const [loading, setLoading] = useState(false);
  const apiUrl = import.meta.env.VITE_API_URL;
  const [searchTerm, setSearchTerm] = useState(null);

  // Validation Schema
  const validationSchema = Yup.object({
    needleCategory: Yup.string().required("Needle category is required"),
    needleType: Yup.string().required("Needle type is required"),
  });

  // Initial values
  const initialValues = {
    needleType: "",
    needleCategory: "",
  };

  const filteredNeedles = useMemo(() => {
    if (!searchTerm) {
      return needles;
    }

    return needles.filter((item) =>
      item.needle_type.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [needles, searchTerm]);

  // Fetch all needle types
  const fetchNeedles = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${apiUrl}/api/needleType/getNT`, {
        withCredentials: true,
      });
      setNeedles(response.data.data || []);
    } catch (error) {
      console.error("Error fetching needles:", error);
      alert("Failed to fetch needle types");
    } finally {
      setLoading(false);
    }
  };

  // Fetch needles on component mount
  useEffect(() => {
    fetchNeedles();
  }, []);

  // Handle form submission for creating new needle
  const handleSubmit = async (
    values,
    { resetForm, setSubmitting, setFieldError }
  ) => {
    const newNeedle = {
      type: values.needleType,
      category: values.needleCategory,
    };

    try {
      const response = await axios.post(
        `${apiUrl}/api/needleType/createNT`,
        newNeedle,
        { withCredentials: true }
      );

      // Refresh the list after successful creation
      await fetchNeedles();
      resetForm();
      setIsAdding(false);
      console.log("New needle added:", newNeedle);
    } catch (error) {
      console.log("Error response:", error.response?.data);

      // Handle server validation errors
      if (error.response?.status === 400) {
        const { message, field } = error.response.data;

        // Map server field names to form field names
        const fieldMapping = {
          type: "needleType",
          category: "needleCategory",
        };

        const formField = fieldMapping[field] || field;

        if (formField) {
          setFieldError(formField, message);
        } else {
          setFieldError("general", message);
        }
      } else {
        setFieldError("general", "Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Handle edit needle
  const handleEdit = (needle) => {
    setEditingNeedle(needle);
    setIsEditing(true);
  };

  // Handle update needle
  const handleUpdate = async (
    values,
    { resetForm, setSubmitting, setFieldError }
  ) => {
    const updatedNeedle = {
      needle_type_id: editingNeedle.needle_type_id,
      type: values.needleType,
      category: values.needleCategory,
    };

    try {
      const response = await axios.put(
        `${apiUrl}/api/needleType/editNT`,
        updatedNeedle,
        { withCredentials: true }
      );

      if (response.status === 200 || response.status === 201) {
        await Swal.fire({
          title: "Success",
          text: "Needle update success",
          icon: "success",
        });
      }

      // Refresh the list after successful update
      await fetchNeedles();
      resetForm();
      setIsEditing(false);
      setEditingNeedle(null);
      console.log("Needle updated:", updatedNeedle);
    } catch (error) {
      console.error("Error response:", error);

      const message =
        error.response?.data?.message ||
        "Unexpected error, please try again later";

      if (error.response?.status === 400) {
        const { message, field } = error.response.data;
        const fieldMapping = {
          type: "needleType",
          category: "needleCategory",
        };
        const formField = fieldMapping[field] || field;

        if (formField) {
          setFieldError(formField, message);
        } else {
          setFieldError("general", message);
        }
      } else {
        setFieldError("general", `${message}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Handle delete needle
  const handleDelete = async (needleId) => {
    if (!window.confirm("Are you sure you want to delete this needle type?")) {
      return;
    }

    try {
      const response = await axios.delete(
        `${apiUrl}/api/needleType/deleteNT/${needleId}`,
        {
          data: { id: needleId },
          withCredentials: true,
        }
      );

      if (response.status === 200) {
        await Swal.fire({
          title: "Success",
          text: "Needle type deleted success",
          icon: "success",
        });
      }

      // Refresh the list after successful deletion
      await fetchNeedles();
      console.log("Needle deleted successfully");
    } catch (error) {
      console.error("Error deleting needle:", error);
      alert("Failed to delete needle type");
    }
  };

  // Form animation
  const formVariant = {
    hidden: { opacity: 0, y: -8 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.2 } },
    exit: { opacity: 0, y: -8, transition: { duration: 0.15 } },
  };

  // Format category for display
  const formatCategory = (category) => {
    return category?.replace(/-/g, " ") || "";
  };

  return (
    <div className="w-full px-4 py-4 sm:px-6 lg:px-8">
      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="section-title">Needle Types</h2>
            <p className="mt-0.5 text-sm text-gray-500">Manage all needle types</p>
          </div>
          {!isAdding && (
            <button
              className="btn btn-primary w-full sm:w-auto"
              onClick={() => setIsAdding(true)}
              disabled={isAdding || isEditing}
            >
              <GrAdd className="text-sm" />
              <span>Add Needle Type</span>
            </button>
          )}
        </div>

        <AnimatePresence>
          {(isAdding || isEditing) && (
            <motion.div
              variants={formVariant}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="card relative shrink-0 overflow-hidden p-6"
            >
              <button
                type="button"
                className="absolute right-4 top-4 p-2 hover:bg-red-100 rounded-full duration-150 text-gray-600"
                onClick={() => {
                  setIsAdding(false);
                  setIsEditing(false);
                  setEditingNeedle(null);
                }}
              >
                <IoMdClose className="text-xl" />
              </button>

              <h2 className="section-title mb-4">
                {isEditing ? "Edit Needle Type" : "Add New Needle Type"}
              </h2>

              <Formik
                initialValues={
                  isEditing
                    ? {
                        needleType: editingNeedle?.needle_type || "",
                        needleCategory: editingNeedle?.needle_category || "",
                      }
                    : initialValues
                }
                validationSchema={validationSchema}
                onSubmit={isEditing ? handleUpdate : handleSubmit}
                enableReinitialize
              >
                {({ isSubmitting, errors, touched }) => (
                  <Form className="space-y-4">
                    {/* General error display */}
                    {errors.general && (
                      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
                        {errors.general}
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="needleCategory"
                          className="font-medium mb-1 block"
                        >
                          Needle Category *
                        </label>
                        <Field
                          as="select"
                          name="needleCategory"
                          className={`form-input ${
                            errors.needleCategory && touched.needleCategory
                              ? "border-red-500"
                              : "border-gray-300"
                          }`}
                        >
                          <option value="">Select Needle Category</option>
                          <option value="ball-point">Ball Point</option>
                          <option value="sharp-point">Sharp Point</option>
                          <option value="universal">Universal</option>
                        </Field>
                        <ErrorMessage
                          name="needleCategory"
                          component="div"
                          className="text-red-500 text-sm mt-1"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="needleType"
                          className="font-medium mb-1 block"
                        >
                          Needle Type *
                        </label>
                        <Field
                          name="needleType"
                          className={`form-input ${
                            errors.needleType && touched.needleType
                              ? "border-red-500"
                              : "border-gray-300"
                          }`}
                          placeholder="Enter needle type"
                        />
                        <ErrorMessage
                          name="needleType"
                          component="div"
                          className="text-red-500 text-sm mt-1"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end space-x-3 pt-4">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => {
                          setIsAdding(false);
                          setIsEditing(false);
                          setEditingNeedle(null);
                        }}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="btn btn-primary"
                      >
                        {isSubmitting
                          ? isEditing
                            ? "Updating..."
                            : "Adding..."
                          : isEditing
                            ? "Update Needle"
                            : "Add Needle"}
                      </button>
                    </div>
                  </Form>
                )}
              </Formik>
            </motion.div>
          )}
        </AnimatePresence>

        {/* search bar */}
        <div className="flex justify-between">
          <div className=""></div>
          <div className="relative">
            <input
              type="text"
              className="form-input w-64 pl-9"
              placeholder="Search by Needle Type"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
          </div>
        </div>

        <div className="overflow-x-auto rounded-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="table-head">
              <tr className="">
                <th
                  scope="col"
                  className="px-4 py-3 text-left"
                >
                  Needle Type
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-left"
                >
                  Category
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-left"
                >
                  Created Date
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredNeedles.map((needle) => (
                <tr key={needle.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2 border-r whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {needle.needle_type}
                    </div>
                  </td>
                  <td className="px-4 py-2 border-r whitespace-nowrap">
                    <div className="text-sm text-gray-900 capitalize">
                      {formatCategory(needle.needle_category)}
                    </div>
                  </td>
                  <td className="px-4 py-2 border-r whitespace-nowrap">
                    <div className="text-sm text-gray-500">
                      {needle.createdAt
                        ? new Date(needle.createdAt).toLocaleDateString()
                        : "N/A"}
                    </div>
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => handleEdit(needle)}
                        className="icon-btn"
                        title="Edit"
                        disabled={isAdding || isEditing}
                      >
                        <IoMdCreate className="text-lg" />
                      </button>
                      <button
                        onClick={() => handleDelete(needle.needle_type_id)}
                        className="icon-btn icon-btn-danger"
                        title="Delete"
                        disabled={isAdding || isEditing}
                      >
                        <IoMdTrash className="text-lg" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default AddNeedle;
