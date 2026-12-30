import { useCallback, useEffect, useState } from "react";
import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL;

// Reads one address of the server. Without a path nothing is read.
// status: loading | ready | error. While it is read again the old data stays
export const useServerData = (path) => {
  const [state, setState] = useState({ path: null, data: null, status: "loading" });

  const refresh = useCallback(
    async (signal) => {
      if (!path) return;
      try {
        const { data } = await axios.get(`${apiUrl}${path}`, {
          withCredentials: true,
          signal,
        });
        setState({ path, data, status: "ready" });
      } catch (error) {
        if (axios.isCancel(error)) return;
        console.error(`${path} was not loaded:`, error);
        setState({ path, data: null, status: "error" });
      }
    },
    [path],
  );

  useEffect(() => {
    const controller = new AbortController();
    refresh(controller.signal);
    return () => controller.abort();
  }, [refresh]);

  const isCurrent = state.path === path;
  return {
    data: isCurrent ? state.data : null,
    status: isCurrent ? state.status : "loading",
    refresh: () => refresh(),
  };
};
