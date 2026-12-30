import axios from "axios";
import {
  confirmDelete,
  promptName,
  toastError,
  toastSuccess,
} from "../utils/dialogs";
import { getErrorMessage } from "../utils/format";

const config = { withCredentials: true };
const capitalize = (text) => text[0].toUpperCase() + text.slice(1);

// Asks for a new, changed or deleted folder and saves it.
// kind: entry of FOLDER_KINDS. onChange: runs after something was saved.
// rename and remove resolve to true when it was done
export const useFolderActions = (kind, onChange) => {
  const { noun } = kind;
  const label = `${capitalize(noun)} name`;

  const askName = (options, save, failure) =>
    promptName({
      label,
      ...options,
      onSubmit: async (folderName) => {
        try {
          await save(folderName);
        } catch (error) {
          return getErrorMessage(error, failure);
        }
      },
    });

  const create = async () => {
    const name = await askName(
      { title: `New ${noun}`, confirmText: `Create ${noun}` },
      (folderName) => axios.post(kind.createFolder, { folderName }, config),
      `The ${noun} could not be created.`,
    );
    if (!name) return;
    toastSuccess(`${capitalize(noun)} created`, name);
    onChange();
  };

  const rename = async (folder) => {
    const name = await askName(
      {
        title: `Rename ${noun}`,
        value: folder.folder_name,
        confirmText: "Save name",
      },
      (folderName) =>
        axios.patch(kind.renameFolder(folder.folder_id), { folderName }, config),
      `The ${noun} could not be renamed.`,
    );
    if (!name) return false;
    toastSuccess(`${capitalize(noun)} renamed`, name);
    onChange();
    return true;
  };

  const remove = async (folder) => {
    const isConfirmed = await confirmDelete(
      `Delete this ${noun}?`,
      `"${folder.folder_name}" will be deleted. This can't be undone. ${capitalize(noun)}s that still contain files can't be deleted.`,
    );
    if (!isConfirmed) return false;
    try {
      await axios.delete(kind.deleteFolder(folder.folder_id), config);
      toastSuccess(`${capitalize(noun)} deleted`, folder.folder_name);
      onChange();
      return true;
    } catch (error) {
      toastError(`${capitalize(noun)} not deleted`, getErrorMessage(error));
      return false;
    }
  };

  return { create, rename, remove };
};
