import { useState, useEffect, useCallback } from 'react';

const useFetch = (fetchFn, params = {}, autoFetch = true) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(
    async (overrideParams) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchFn(overrideParams || params);
        setData(res.data);
        return res.data;
      } catch (err) {
        const message = err.response?.data?.message || 'An error occurred';
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [fetchFn] // eslint-disable-line
  );

  useEffect(() => {
    if (autoFetch) execute();
  }, [autoFetch]); // eslint-disable-line

  return { data, loading, error, refetch: execute };
};

export default useFetch;
