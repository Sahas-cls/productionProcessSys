import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import useOperationBulletin from "../hooks/useOperationBulletin";
import useStyles from "../hooks/useStyles";
import { addStyleDetails, countSubOperations } from "../utils/styles";
import StyleCatalogue from "./StyleCatalogue";

const getFacts = (style) => [
  ["Main operations", style.operations?.length ?? 0, "indigo"],
  ["Sub-operations", countSubOperations(style), "teal"],
];

const getText = (style) =>
  [
    style.po_number,
    `${style.operations?.length ?? 0} main operations`,
    `${countSubOperations(style)} sub-operations`,
    ...(style.operations ?? []).map(({ operation_name }) => operation_name),
  ].join(" ");

// Styles that have operations
const ViewOperationBulletin = () => {
  const navigate = useNavigate();
  const { operationBulletingList, isLoading, error, refreshOB } =
    useOperationBulletin();
  const { stylesList } = useStyles();
  const styles = useMemo(
    () => addStyleDetails(operationBulletingList, stylesList),
    [operationBulletingList, stylesList],
  );

  return (
    <StyleCatalogue
      title="Operations"
      intro="Choose a style to see and edit its operations"
      styles={styles}
      isLoading={isLoading}
      error={error}
      onRefresh={refreshOB}
      storageKey="operations"
      openLabel="View Operations"
      onOpen={({ style_id }) =>
        navigate("/operation-bulletin/operation-details", { state: style_id })
      }
      getFacts={getFacts}
      getText={getText}
      emptyText="Styles appear here once they have operations."
    />
  );
};

export default ViewOperationBulletin;
