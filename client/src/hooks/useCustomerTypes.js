import { useCallback, useEffect, useState } from "react";
import axios from "axios";

const typesUrl = `${import.meta.env.VITE_API_URL}/api/customerTypes/getCustomerTypes`;

// customerTypes is null until the list has loaded
function useCustomerTypes() {
  const [customerTypes, setCustomerTypes] = useState(null);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      const response = await axios.get(typesUrl, { withCredentials: true });
      setCustomerTypes(response.data.data);
    } catch (err) {
      console.error("Error fetching customer types:", err);
      setError(err);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { customerTypes, error, refresh };
}

export default useCustomerTypes;
