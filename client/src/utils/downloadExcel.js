import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL;

// Saves an Excel file that the server creates
export const downloadExcel = async (path, fileName) => {
  const response = await axios.get(`${apiUrl}${path}`, {
    withCredentials: true,
    responseType: "blob",
  });
  const url = URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
