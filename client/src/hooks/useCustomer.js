import axios from "axios";
import { useCallback, useEffect, useState } from "react";

const customersUrl = `${import.meta.env.VITE_API_URL}/api/customers/getCustomers`;

// customerList is null until the first load has finished
function useCustomer() {
  const [customerList, setCustomerList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(customersUrl, { withCredentials: true });
      setCustomerList(response.data.data);
      setError(null);
    } catch (err) {
      console.error("Error fetching customers:", err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { customerList, loading, error, refresh };
}

export default useCustomer;
