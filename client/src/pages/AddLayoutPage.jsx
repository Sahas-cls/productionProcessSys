import { useParams } from "react-router-dom";
import AddLineLayout from "../components/AddLineLayout";
import RequireLogin from "../components/RequireLogin";

const AddLayoutPage = () => {
  const { styleId } = useParams();
  return (
    <RequireLogin roles={["Admin", "SuperAdmin"]}>
      {() => <AddLineLayout key={styleId} styleId={styleId} />}
    </RequireLogin>
  );
};

export default AddLayoutPage;
