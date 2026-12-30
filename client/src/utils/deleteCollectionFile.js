import axios from "axios";
import { authConfig } from "../data/folderKinds";
import { confirmDelete, toastError, toastSuccess } from "./dialogs";
import { getErrorMessage } from "./format";

// Asks first. True when the file is gone
export const deleteCollectionFile = async (kind, item) => {
  const isConfirmed = await confirmDelete(
    `Delete this ${item.isVideo ? "video" : "image"}?`,
    "The file is removed for everyone. This can't be undone.",
    { record: item.name },
  );
  if (!isConfirmed) return false;
  try {
    await axios.delete(kind.deleteMedia(item.id), authConfig());
    toastSuccess("File deleted", item.name);
    return true;
  } catch (error) {
    toastError("File not deleted", getErrorMessage(error));
    return false;
  }
};
