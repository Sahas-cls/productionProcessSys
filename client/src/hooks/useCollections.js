import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { authConfig, loadFolderMedia } from "../data/folderKinds";
import { getCollection } from "../utils/collections";

// The list of folders comes without counts, so the files of each folder are
// asked for as well, a few folders at a time
const REQUESTS_AT_ONCE = 4;

// All collections of a kind, see getCollection. They are there before their
// files are. status: loading | ready | error
export const useCollections = (kind) => {
  const [folders, setFolders] = useState([]);
  const [files, setFiles] = useState({});
  const [status, setStatus] = useState("loading");
  const [isSessionOver, setIsSessionOver] = useState(false);
  const controller = useRef(null);

  const refresh = useCallback(async () => {
    controller.current?.abort();
    const { signal } = (controller.current = new AbortController());
    setIsSessionOver(false);
    try {
      const { data } = await axios.get(kind.listFolders, { ...authConfig(), signal });
      const list = data.data ?? [];
      setFolders(list);
      setStatus("ready");

      const queue = list.map(({ folder_id }) => folder_id);
      const work = async () => {
        while (queue.length && !signal.aborted) {
          const id = queue.shift();
          const items = await loadFolderMedia(kind, id, { signal }).catch((error) => {
            if (!signal.aborted) {
              console.error(`Folder ${id} was not read:`, error);
              // The list of folders is also sent without a login, their files are not
              if (error.response?.status === 401) setIsSessionOver(true);
            }
            return null;
          });
          if (!signal.aborted) setFiles((current) => ({ ...current, [id]: items }));
        }
      };
      Array.from({ length: REQUESTS_AT_ONCE }, work);
    } catch (error) {
      if (signal.aborted) return;
      console.error("The folders were not loaded:", error);
      setStatus("error");
    }
  }, [kind]);

  useEffect(() => {
    refresh();
    return () => controller.current.abort();
  }, [refresh]);

  const collections = useMemo(
    () => folders.map((folder) => getCollection(folder, files[folder.folder_id])),
    [folders, files],
  );

  return {
    collections,
    status,
    isSessionOver,
    refresh,
    retry: () => {
      setStatus("loading");
      setFiles({});
      refresh();
    },
  };
};
