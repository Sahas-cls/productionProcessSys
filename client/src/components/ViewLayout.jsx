import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import useFetchLayout from "../hooks/useLineLayout";
import useStyles from "../hooks/useStyles";
import { clearBulletinView } from "../utils/referenceLinks";
import { addStyleDetails } from "../utils/styles";
import StyleCatalogue from "./StyleCatalogue";

const LAST_KEY = "lastLayout";

const getFacts = ({ mainOperationCount, subOperationCount }) => [
  ["Main operations", mainOperationCount ?? 0, "indigo", "Main ops"],
  ["Sub-operations", subOperationCount ?? 0, "teal", "Sub-ops"],
];

// All styles, as the way to their operation bulletin
const ViewLayout = () => {
  const navigate = useNavigate();
  const { layoutList, isLoading, error, refresh } = useFetchLayout();
  const { stylesList } = useStyles();
  const styles = useMemo(
    () => addStyleDetails(layoutList, stylesList),
    [layoutList, stylesList],
  );
  const lastViewed = localStorage.getItem(LAST_KEY);

  return (
    <StyleCatalogue
      title="Operation Bulletin"
      intro="Choose a style to see its operations, videos and images"
      styles={styles}
      isLoading={isLoading}
      error={error}
      onRefresh={refresh}
      storageKey="bulletin"
      openLabel="Open Bulletin"
      onOpen={({ style_id }) => {
        localStorage.setItem(LAST_KEY, style_id);
        // Search and filter are kept for the way back, not for a new visit
        clearBulletinView(style_id);
        navigate(`/bulletin/${style_id}`);
      }}
      getFacts={getFacts}
      getNote={({ style_id }) =>
        String(style_id) === lastViewed && "Last viewed"
      }
      getWarning={({ subOperationCount }) =>
        !subOperationCount && "No operations yet"
      }
      emptyText="Styles appear here once they are added."
    />
  );
};

export default ViewLayout;
