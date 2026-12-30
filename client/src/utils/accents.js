const ACCENTS = [
  "bg-blue-50 text-blue-600",
  "bg-cyan-50 text-cyan-700",
  "bg-violet-50 text-violet-700",
  "bg-amber-50 text-amber-700",
  "bg-green-50 text-green-600",
];

// The colour only helps recognition. It follows the ID, so a record keeps its
// colour when the list is filtered.
export const getAccent = (id = 0) => ACCENTS[id % ACCENTS.length];
