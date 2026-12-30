import axios from "axios";
import { useEffect, useState } from "react";
const apiUrl = import.meta.env.VITE_API_URL;

function useOperationBulleting() {
  const [operationBulletingList, setOperationBulletingList] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchBulletings = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(
        `${apiUrl}/api/operationBulleting/getAllOB`,
        {
          withCredentials: true,
        }
      );
      if (response.status === 200) {
        setOperationBulletingList(response.data.data);
        setError(null);
      }
    } catch (error) {
      console.error(error);
      setError(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBulletings();
  }, []);

  return {
    isLoading,
    error,
    refreshOB: fetchBulletings,
    operationBulletingList,
    setOperationBulletingList,
  };
}

export default useOperationBulleting;
