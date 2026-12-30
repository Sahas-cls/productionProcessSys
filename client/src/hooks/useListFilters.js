import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

// Filters and other settings of a list, kept in the address. Going back from
// another page, or reloading, shows the same list again.
// Both objects hold default values and have to be constants. "Clear all" only
// resets the filters. The list has to have a `page` setting.
// memoryKey: also keeps them until the tab is closed, so a link to the list
// shows it as it was left
export const useListFilters = (filters, settings, memoryKey) => {
  const defaults = { ...filters, ...settings };
  const [params, setParams] = useSearchParams();
  // Typing has to show at once, which the address does not guarantee
  const [state, setState] = useState(() => {
    const saved =
      memoryKey && !params.toString() ? sessionStorage.getItem(memoryKey) : null;
    const source = saved ? new URLSearchParams(saved) : params;
    return Object.fromEntries(
      Object.keys(defaults).map((key) => [key, source.get(key) ?? defaults[key]]),
    );
  });

  const update = (change) => setState((old) => ({ ...old, ...change }));

  const address = new URLSearchParams(
    Object.entries(state).filter(([key, value]) => value !== defaults[key]),
  ).toString();
  const current = params.toString();

  useEffect(() => {
    if (address !== current) setParams(address, { replace: true });
    if (memoryKey) sessionStorage.setItem(memoryKey, address);
  }, [address, current, setParams, memoryKey]);

  return {
    state,
    hasFilters: Object.keys(filters).some((key) => state[key].trim() !== ""),
    // Another list starts on its first page
    setFilters: (change) => update({ page: "1", ...change }),
    clearFilters: () => update({ ...filters, page: "1" }),
    setPage: (page) => update({ page: String(page) }),
    update,
  };
};
