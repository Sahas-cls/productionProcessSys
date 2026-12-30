export const PAGE_SIZE = 25;

// The same word is often stored with other capitals or spaces
export const getKey = (text) =>
  (text ?? "").trim().replace(/\s+/g, " ").toLowerCase();

// Choices for a filter, taken from the machines, A-Z
export const getChoices = (machines, field) => {
  const choices = new Map();
  for (const machine of machines) {
    const id = getKey(machine[field]);
    if (id && !choices.has(id)) {
      choices.set(id, { id, name: machine[field].trim().replace(/\s+/g, " ") });
    }
  }
  return [...choices.values()].sort((a, b) => a.name.localeCompare(b.name));
};

const FILTER_FIELDS = {
  type: "machine_type",
  brand: "machine_brand",
  location: "machine_location",
  status: "machine_status",
};

// Every word of the search has to appear somewhere in the machine
export const filterMachines = (machines, { search, ...filters }) => {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return machines.filter((machine) => {
    for (const [filter, field] of Object.entries(FILTER_FIELDS)) {
      if (filters[filter] && getKey(machine[field]) !== filters[filter]) {
        return false;
      }
    }
    if (!words.length) return true;
    const text = [
      machine.machine_no,
      machine.machine_name,
      machine.machine_type,
      machine.machine_brand,
      machine.machine_location,
    ]
      .join(" ")
      .toLowerCase();
    return words.every((word) => text.includes(word));
  });
};

// Content of the QR label. Labels that are already printed use it, so it must
// stay exactly the same.
export const getQrValue = ({ machine_no, machine_name, status }) =>
  `${machine_no} | ${machine_name} | ${status}`;

// First letters of the type, "DN" for "DOUBLE NEEDLE MACHINE"
export const getTypeCode = (type) => {
  const words = getKey(type)
    .split(/[^a-z0-9]+/)
    .filter((word) => word && word !== "machine");
  const code =
    words.length > 1 ? words.map((word) => word[0]).join("") : words[0] ?? "";
  return code.slice(0, words.length > 1 ? 3 : 2).toUpperCase();
};

// "active" comes from the form and "Available" from the Excel file. Both mean
// that the machine can be used.
export const isWorking = (status) =>
  status === "active" || status === "Available";

export const getStatusLabel = (status) =>
  status ? status[0].toUpperCase() + status.slice(1) : "No status";
