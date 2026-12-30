import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL;

// The forms that add an operation ask for the needle size and store it as
// needle_count. Only the edit page knows both, and always fills needle_size.
// Without it, the stored number is therefore the size
export const getNeedleFacts = ({ needle_count, needle_size }) =>
  needle_size === null || needle_size === undefined
    ? [["Needle size", needle_count]]
    : [
        // The server stores 0 for an empty size
        ["Needle size", Number(needle_size) || null],
        ["Needle count", needle_count],
      ];

const toSubOperation = (subOp) => ({
  id: subOp.sub_operation_id,
  mainOperationId: subOp.main_operation_id,
  name: subOp.sub_operation_name,
  smv: subOp.smv,
  machine: subOp.machine_type,
  videoCount: Number(subOp.media_count) || 0,
  imageCount: Number(subOp.image_count) || 0,
  remark: subOp.remark,
  facts: [
    [
      "Linked machines",
      (subOp.machines ?? [])
        .map(({ machine_no, machine_name }) =>
          [machine_no, machine_name].filter(Boolean).join(" · "),
        )
        .join(", "),
    ],
    ...getNeedleFacts(subOp),
    ["Needle gauge", subOp.needle_gauge],
    ["Stitches per inch", subOp.spi],
    ["Folder type", subOp.folder_type],
    ["Cuttable width", subOp.cuttable_width],
    ["Finish width", subOp.finish_width],
  ],
});

const toHelperOperation = (helper) => ({
  id: helper.helper_id,
  isHelper: true,
  name: helper.operation_name,
  smv: helper.mc_smv,
  machine: helper.mc_type,
  videoCount: Number(helper.video_count) || 0,
  imageCount: Number(helper.image_count) || 0,
  remark: helper.comments,
  facts: [["Operation code", helper.operation_code]],
});

// Operations of a style for the reference viewer, in the order of its bulletin.
// Uses the same request as the bulletin, so the counts come along.
// groups: main operations, or the helper operations as one group
export const useStyleOperations = (styleId) => {
  const [data, setData] = useState(null);
  const [hasFailed, setHasFailed] = useState(false);
  const latest = useRef(0);

  const refresh = useCallback(async () => {
    const request = ++latest.current;
    if (!styleId) return;
    setHasFailed(false);
    try {
      const { data: reply } = await axios.get(
        `${apiUrl}/api/workstations/getWorkstations/${styleId}`,
        { withCredentials: true },
      );
      if (request !== latest.current) return;
      if (!reply.data) throw new Error("The style was not found");
      setData({
        styleId: String(styleId),
        style: reply.data,
        groups: [
          ...(reply.data.operations ?? []).map((operation) => ({
            id: `main-${operation.operation_id}`,
            name: operation.operation_name || "N/A",
            operations: (operation.subOperations ?? []).map(toSubOperation),
          })),
          {
            id: "helpers",
            name: "Helper operations",
            isHelper: true,
            operations: (reply.helperOp?.helpers ?? []).map(toHelperOperation),
          },
        ],
      });
    } catch (error) {
      if (request !== latest.current) return;
      console.error("The operations were not loaded:", error);
      setHasFailed(true);
    }
  }, [styleId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const isCurrent = data?.styleId === String(styleId);
  return {
    style: isCurrent ? data.style : null,
    groups: isCurrent ? data.groups : null,
    hasFailed,
    refresh,
  };
};
