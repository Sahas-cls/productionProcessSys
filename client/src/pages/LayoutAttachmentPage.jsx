import axios from "axios";
import { useEffect, useState } from "react";
import { useLocation, useOutletContext, useParams } from "react-router-dom";
import TechPackList from "../components/media/TechPackList";

const apiUrl = import.meta.env.VITE_API_URL;

export const LayoutAttachmentPage = () => {
  const { styleId } = useParams();
  const { state } = useLocation();
  const setPageName = useOutletContext();
  const [style, setStyle] = useState(null);
  const styleNo = style?.style_no ?? state?.styleNo;

  useEffect(() => {
    let isCurrent = true;
    axios
      .get(`${apiUrl}/api/styles/getStyle/${styleId}`, { withCredentials: true })
      .then(({ data }) => isCurrent && setStyle(data.data))
      .catch((error) => console.error("The style was not loaded:", error));
    return () => {
      isCurrent = false;
    };
  }, [styleId]);

  // Shows the style number in the breadcrumb
  useEffect(() => {
    if (styleNo) setPageName(`Style ${styleNo}`);
    return () => setPageName(null);
  }, [styleNo, setPageName]);

  return (
    <TechPackList
      canUpload
      styleId={styleId}
      style={style ?? (state?.styleNo && { style_no: state.styleNo })}
      backTo="/Layout"
    />
  );
};

export default LayoutAttachmentPage;
