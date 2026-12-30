import { useSearchParams } from "react-router-dom";

// Values kept in the address, so they are still there on the way back.
// Returns the parameters and change({ name: value }). An empty value removes it
export const useAddressParams = () => {
  const [params, setParams] = useSearchParams();
  const change = (values) =>
    setParams(
      (current) => {
        for (const [name, value] of Object.entries(values)) {
          if (value) current.set(name, value);
          else current.delete(name);
        }
        return current;
      },
      { replace: true },
    );
  return [params, change];
};
