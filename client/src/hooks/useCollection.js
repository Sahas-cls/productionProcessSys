import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { authConfig, loadFolderMedia } from "../data/folderKinds";
import { getCollection } from "../utils/collections";
import { deleteCollectionFile } from "../utils/deleteCollectionFile";
import { getErrorMessage } from "../utils/format";

// One collection with its files.
// status: loading | ready | missing | error
export const useCollection = (kind, folderId) => {
  const [folder, setFolder] = useState(null);
  const [items, setItems] = useState(undefined);
  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const controller = useRef(null);

  const refresh = useCallback(async () => {
    controller.current?.abort();
    const { signal } = (controller.current = new AbortController());
    try {
      const [{ data }, files] = await Promise.all([
        axios.get(kind.getFolder(folderId), { ...authConfig(), signal }),
        loadFolderMedia(kind, folderId, { signal }),
      ]);
      if (signal.aborted) return;
      setFolder(data.data);
      setItems(files);
      setStatus("ready");
    } catch (error) {
      if (signal.aborted) return;
      console.error("The collection was not loaded:", error);
      setErrorMessage(
        error.response?.status === 401
          ? "Your session has ended. Log in again to see the files."
          : getErrorMessage(error, "Check your connection and try again."),
      );
      setStatus(error.response?.status === 404 ? "missing" : "error");
    }
  }, [kind, folderId]);

  useEffect(() => {
    refresh();
    return () => controller.current.abort();
  }, [refresh]);

  return {
    collection: useMemo(() => folder && getCollection(folder, items), [folder, items]),
    status,
    errorMessage,
    refresh,
    retry: () => {
      setStatus("loading");
      refresh();
    },
    // Asks first. True when the file is gone
    removeFile: async (item) => {
      if (!(await deleteCollectionFile(kind, item))) return false;
      setItems((current) => current.filter(({ id }) => id !== item.id));
      return true;
    },
  };
};
