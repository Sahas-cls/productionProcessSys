import { useCallback, useEffect, useRef, useState } from "react";
import { describeError } from "../utils/apiError";
import { confirmDelete, toastError, toastSuccess } from "../utils/dialogs";
import { deleteMedia, loadMedia } from "../utils/operationMedia";

const NO_ITEMS = [];

// Files of one record. listKeys: entries of MEDIA_LISTS, joined with a comma
export const useMediaList = (listKeys, id) => {
  // { key, items }. Files of the record before are not shown for this one
  const [loaded, setLoaded] = useState(null);
  const key = `${listKeys}:${id}`;
  // loading | ready | error
  const [status, setStatus] = useState("loading");

  const latest = useRef(0);

  const refresh = useCallback(async () => {
    // A slow answer for the operation before must not replace this one
    const request = ++latest.current;
    if (!id) return;
    try {
      const lists = await Promise.all(
        listKeys.split(",").map((key) => loadMedia(key, id)),
      );
      if (request !== latest.current) return;
      setLoaded({ key: `${listKeys}:${id}`, items: lists.flat() });
      setStatus("ready");
    } catch (error) {
      if (request !== latest.current) return;
      console.error("The files were not loaded:", error);
      setStatus("error");
    }
  }, [listKeys, id]);

  useEffect(() => {
    setStatus("loading");
    refresh();
  }, [refresh]);

  const items = loaded?.key === key ? loaded.items : NO_ITEMS;
  return {
    items,
    status: status === "ready" && loaded?.key !== key ? "loading" : status,
    refresh,
    retry: () => {
      setStatus("loading");
      refresh();
    },
    // Asks first. True when the file is gone
    remove: async (item, title) => {
      const isConfirmed = await confirmDelete(
        title,
        "The file is removed for everyone. This can't be undone.",
        { record: item.name },
      );
      if (!isConfirmed) return false;
      try {
        await deleteMedia(item);
        toastSuccess("File deleted", item.name);
        await refresh();
        return true;
      } catch (error) {
        console.error("The file was not deleted:", error);
        toastError(
          "File not deleted",
          describeError(error, "Please try again."),
        );
        return false;
      }
    },
  };
};
