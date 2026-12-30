import { SORTS } from "../utils/styles";
import { useListFilters } from "./useListFilters";

const FILTERS = { search: "", factory: "", customer: "", season: "" };
const SETTINGS = { sort: "newest", page: "1", style: "" };

// Filters, sorting, page and the open style of the Style page
export const useStyleFilters = (memoryKey) => {
  const { state, update, ...list } = useListFilters(
    FILTERS,
    SETTINGS,
    memoryKey,
  );
  return {
    ...list,
    // The address can hold anything
    state: SORTS[state.sort] ? state : { ...state, sort: SETTINGS.sort },
    openStyle: (id) => update({ style: String(id) }),
    closeStyle: () => update({ style: "" }),
  };
};
