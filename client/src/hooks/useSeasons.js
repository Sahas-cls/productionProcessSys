import axios from "axios";
import { useCallback, useEffect, useState } from "react";

const seasonsUrl = `${import.meta.env.VITE_API_URL}/api/seasons/getSeasons`;

// seasonsList is null until the first load has finished
function useSeasons() {
  const [seasonsList, setseasonsList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const seasonRefresh = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(seasonsUrl);
      setseasonsList(response.data.data);
      setError(null);
    } catch (err) {
      console.error("Error fetching seasons:", err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    seasonRefresh();
  }, [seasonRefresh]);

  return { seasonsList, loading, error, seasonRefresh, setseasonsList };
}

export default useSeasons;
