import * as Yup from "yup";
import { NeedleIcon, ThreadSpoolIcon } from "../components/ui/SewingIcons";

const apiUrl = import.meta.env.VITE_API_URL;

const CATEGORIES = [
  {
    id: "ball-point",
    label: "Ball Point",
    className: "bg-violet-50 text-violet-700",
  },
  {
    id: "sharp-point",
    label: "Sharp Point",
    className: "bg-cyan-50 text-cyan-800",
  },
  { id: "universal", label: "Universal", className: "bg-blue-100 text-blue-700" },
];

// Label and colours of a category. One that is not listed stays neutral
export const getCategory = (category) =>
  CATEGORIES.find(({ id }) => id === category) ?? {
    label: (category || "N/A").replace(/-/g, " "),
    className: "bg-gray-100 text-gray-700",
  };

export const getCategoryLabel = (category) => getCategory(category).label;

// The values that the records really have, as choices for a filter
const getFilterOptions = (records, getValue, getName) =>
  [...new Set(records.map(getValue))]
    .filter(Boolean)
    .map((id) => ({ id, name: getName(id) }))
    .sort((a, b) => a.name.localeCompare(b.name));

const getStatus = ({ status }) => (status ? "active" : "inactive");

const needleBody = (values) => ({
  type: values.needleType,
  category: values.needleCategory,
});

// What differs between the two lists of the Needle & Threads page
export const NEEDLE_THREAD_KINDS = {
  needles: {
    isNeedle: true,
    tab: "Needles",
    title: "Needle type",
    noun: "needle type",
    plural: "needle types",
    icon: NeedleIcon,
    accentTint: "bg-blue-50",
    accentText: "text-blue-600",
    addText: "Operations can use it once saved.",
    idField: "needle_type_id",
    nameField: "needle_type",
    filter: {
      label: "Category",
      all: "All categories",
      getValue: (record) => record.needle_category,
      getOptions: (records) =>
        getFilterOptions(
          records,
          (record) => record.needle_category,
          getCategoryLabel,
        ),
    },
    getName: (values) => values.needleType,
    schema: Yup.object({
      needleType: Yup.string().required("Needle type is required"),
      needleCategory: Yup.string().required("Needle category is required"),
    }),
    // A stored category that the form does not offer stays selectable
    getCategories: (stored) =>
      !stored || CATEGORIES.some(({ id }) => id === stored)
        ? CATEGORIES
        : [...CATEGORIES, { id: stored, label: getCategoryLabel(stored) }],
    getValues: (record) => ({
      needleType: record?.needle_type ?? "",
      needleCategory: record?.needle_category ?? "",
    }),
    createRequest: (values) => ({
      method: "post",
      url: `${apiUrl}/api/needleType/createNT`,
      data: needleBody(values),
    }),
    editRequest: (record, values) => ({
      method: "put",
      url: `${apiUrl}/api/needleType/editNT`,
      data: { needle_type_id: record.needle_type_id, ...needleBody(values) },
    }),
    deleteUrl: (id) => `${apiUrl}/api/needleType/deleteNT/${id}`,
  },
  threads: {
    isNeedle: false,
    tab: "Threads",
    title: "Thread category",
    noun: "thread category",
    plural: "thread categories",
    icon: ThreadSpoolIcon,
    accentTint: "bg-cyan-50",
    accentText: "text-cyan-700",
    addText: "Operations can use it once saved.",
    idField: "thread_id",
    nameField: "thread_category",
    // Threads have no category besides their name
    filter: {
      label: "Status",
      all: "All statuses",
      getValue: getStatus,
      getOptions: (records) =>
        getFilterOptions(records, getStatus, (id) =>
          id === "active" ? "Active" : "Inactive",
        ),
    },
    getName: (values) => values.threadCategory,
    schema: Yup.object({
      threadCategory: Yup.string()
        .required("Thread category is required")
        .min(2, "Thread category must be at least 2 characters")
        .max(100, "Thread category must not exceed 100 characters")
        .matches(
          /^[a-zA-Z0-9\s\-_]+$/,
          "Thread category can only contain letters, numbers, spaces, hyphens and underscores",
        ),
      description: Yup.string().max(
        500,
        "Description must not exceed 500 characters",
      ),
      isActive: Yup.boolean(),
    }),
    getValues: (record) => ({
      threadCategory: record?.thread_category ?? "",
      description: record?.description ?? "",
      isActive: Boolean(record?.status),
    }),
    createRequest: (values) => ({
      method: "post",
      url: `${apiUrl}/api/thread/createThread`,
      data: values,
    }),
    editRequest: (record, values) => ({
      method: "put",
      url: `${apiUrl}/api/thread/editThread/${record.thread_id}`,
      data: values,
    }),
    deleteUrl: (id) => `${apiUrl}/api/thread/deleteThread/${id}`,
  },
};

// Choices for a SearchSelect. Undefined while the list is loading
export const toNeedleOptions = (needles) =>
  needles?.map(({ needle_type_id, needle_type, needle_category }) => ({
    id: needle_type_id,
    label: needle_type,
    hint: getCategoryLabel(needle_category),
  }));

export const toThreadOptions = (threads) =>
  threads?.map(({ thread_id, thread_category, description }) => ({
    id: thread_id,
    label: thread_category,
    hint: description,
  }));

export const toMachineTypeOptions = (types) =>
  types?.filter(Boolean).map((type) => ({ id: type, label: type }));
