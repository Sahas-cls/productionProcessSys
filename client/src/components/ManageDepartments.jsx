import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  LuLoaderCircle,
  LuNetwork,
  LuPlus,
} from "react-icons/lu";
import { useSingleSave } from "../hooks/useSingleSave";
import { confirmDelete, toastError, toastSuccess } from "../utils/dialogs";
import FactoryIcon from "./admin/FactoryIcon";
import Drawer from "./ui/Drawer";
import { EmptyState, ErrorState } from "./ui/States";
import RowActions from "./ui/RowActions";

const departmentsUrl = `${import.meta.env.VITE_API_URL}/api/departments`;
const config = { withCredentials: true };

const getErrorMessage = (error, fallback) =>
  (error.response?.status < 500 && error.response.data?.message) || fallback;

// The server refuses short names without giving a reason
const getSaveHint = (name) =>
  name.length < 3
    ? "Use at least 3 characters."
    : "Check your connection and try again.";

const DepartmentRow = ({ department, isBusy, onRename, onDelete }) => {
  // null when the row is not being edited
  const [name, setName] = useState(null);
  const [error, setError] = useState(null);
  const { department_name } = department;

  const stopEditing = () => {
    setName(null);
    setError(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const message = await onRename(name.trim());
    if (message) setError(message);
    else stopEditing();
  };

  if (name !== null) {
    return (
      <li className="bg-blue-50/50 px-3 py-2.5">
        <form className="flex items-center gap-2" onSubmit={handleSubmit}>
          <input
            type="text"
            autoFocus
            aria-label={`New name for ${department_name}`}
            aria-invalid={Boolean(error)}
            className="form-input min-w-0 flex-1"
            value={name}
            disabled={isBusy}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              // Escape leaves the row, not the whole drawer
              if (event.key !== "Escape") return;
              event.stopPropagation();
              stopEditing();
            }}
          />
          <button
            type="submit"
            className="btn btn-sm btn-primary"
            disabled={isBusy || !name.trim()}
          >
            Save
          </button>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            disabled={isBusy}
            onClick={stopEditing}
          >
            Cancel
          </button>
        </form>
        {error && (
          <p role="alert" className="mt-1.5 text-[13px] font-medium text-red-600">
            {error}
          </p>
        )}
      </li>
    );
  }

  return (
    <li className="flex items-center gap-2 py-1.5 pl-4 pr-2 transition-colors duration-150 hover:bg-gray-50">
      <span className="min-w-0 flex-1 break-words text-sm font-medium text-gray-900">
        {department_name}
      </span>
      <RowActions
        type="department"
        name={department_name}
        disabled={isBusy}
        onEdit={() => setName(department_name)}
        onDelete={onDelete}
      />
    </li>
  );
};

const ManageDepartments = ({ factory, onClose }) => {
  const { factory_id, factory_code, factory_name } = factory;
  const [departments, setDepartments] = useState([]);
  const [status, setStatus] = useState("loading");
  const [isBusy, setIsBusy] = useState(false);
  const [newName, setNewName] = useState("");
  const [addError, setAddError] = useState(null);

  const fetchDepartments = useCallback(async () => {
    try {
      const response = await axios.get(`${departmentsUrl}/${factory_id}`, config);
      setDepartments(response.data.data ?? []);
      setStatus("ready");
    } catch (error) {
      console.error("Error fetching departments:", error);
      setStatus("error");
    }
  }, [factory_id]);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  // Runs one change at a time and returns a message when it fails
  const save = useSingleSave(async (request, successTitle, name, fallback) => {
    setIsBusy(true);
    try {
      await request();
      toastSuccess(successTitle, name);
      await fetchDepartments();
      return null;
    } catch (error) {
      console.error("Department operation error:", error);
      return getErrorMessage(error, fallback);
    } finally {
      setIsBusy(false);
    }
  });

  const handleAdd = async (event) => {
    event.preventDefault();
    const name = newName.trim();
    const message = await save(
      () =>
        axios.post(
          departmentsUrl,
          { department_name: name, factory_id },
          config,
        ),
      "Department added",
      name,
      `The department was not added. ${getSaveHint(name)}`,
    );
    setAddError(message);
    if (!message) setNewName("");
  };

  const handleRename = (department, name) =>
    save(
      () =>
        axios.put(
          `${departmentsUrl}/${department.department_id}`,
          { department_name: name },
          config,
        ),
      "Department updated",
      name,
      `The name was not saved. ${getSaveHint(name)}`,
    );

  const handleDelete = async ({ department_id, department_name }) => {
    const isConfirmed = await confirmDelete(
      "Delete this department?",
      "Departments with users assigned can't be deleted. This can't be undone.",
      {
        record: `${department_name} (${factory_code})`,
        confirmText: "Delete Department",
      },
    );
    if (!isConfirmed) return;
    const message = await save(
      () => axios.delete(`${departmentsUrl}/${department_id}`, config),
      "Department deleted",
      department_name,
      "The server could not delete it. Please try again.",
    );
    if (message) toastError("Department not deleted", message);
  };

  return (
    <Drawer
      title="Departments"
      description={`${factory_code} · ${factory_name}`}
      icon={<FactoryIcon factoryId={factory_id} />}
      onClose={onClose}
      canClose={!isBusy}
      footer={
        <button
          type="button"
          className="btn btn-secondary"
          disabled={isBusy}
          onClick={onClose}
        >
          Close
        </button>
      }
    >
      <form onSubmit={handleAdd}>
        <label
          htmlFor="newDepartment"
          className="drawer-section mb-2 block"
        >
          Add a department
        </label>
        <div className="flex gap-2">
          <input
            id="newDepartment"
            type="text"
            autoComplete="off"
            data-autofocus
            className={`form-input min-w-0 flex-1 ${
              addError ? "!border-red-600" : ""
            }`}
            aria-invalid={Boolean(addError)}
            aria-describedby="newDepartment-help"
            value={newName}
            disabled={isBusy}
            onChange={(event) => {
              setNewName(event.target.value);
              setAddError(null);
            }}
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isBusy || !newName.trim()}
          >
            {isBusy ? (
              <LuLoaderCircle size={16} className="animate-spin" />
            ) : (
              <LuPlus size={16} />
            )}
            Add
          </button>
        </div>
        <p
          id="newDepartment-help"
          role={addError ? "alert" : undefined}
          className={`mt-1.5 text-[13px] ${
            addError ? "font-medium text-red-600" : "text-gray-500"
          }`}
        >
          {addError || "At least 3 characters"}
        </p>
      </form>

      <h3 className="drawer-section mb-3 mt-6 flex items-center gap-2 border-t border-gray-200 pt-5">
        Current departments
        {status === "ready" && (
          <span className="badge">{departments.length}</span>
        )}
      </h3>

      {status === "loading" && (
        <div role="status" aria-label="Loading departments" className="space-y-2">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="skeleton h-11" />
          ))}
        </div>
      )}
      {status === "error" && (
        <ErrorState
          title="Departments could not be loaded"
          text="Check your connection and try again."
          onRetry={() => {
            setStatus("loading");
            fetchDepartments();
          }}
        />
      )}
      {status === "ready" && departments.length === 0 && (
        <EmptyState
          icon={<LuNetwork size={22} />}
          title="No departments yet"
          text="Add the first one above."
        />
      )}
      {status === "ready" && departments.length > 0 && (
        <ul className="divide-y divide-gray-200 overflow-hidden rounded-lg border border-gray-200">
          {departments.map((department) => (
            <DepartmentRow
              key={department.department_id}
              department={department}
              isBusy={isBusy}
              onRename={(name) => handleRename(department, name)}
              onDelete={() => handleDelete(department)}
            />
          ))}
        </ul>
      )}
    </Drawer>
  );
};

export default ManageDepartments;
