import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LuUpload } from "react-icons/lu";
import useStyles from "../hooks/useStyles";
import MediaUploadDialog from "./media/MediaUploadDialog";
import StyleCatalogue from "./StyleCatalogue";

const LAST_KEY = "lastLayoutFiles";

const getFacts = ({ attachment_count }) => [
  ["Layout files", Number(attachment_count) || 0, "indigo"],
];

// All styles, as the way to their layout files
const Layouts = () => {
  const navigate = useNavigate();
  const { stylesList, isLoading, error, refresh } = useStyles();
  // Style that a layout file is uploaded for
  const [target, setTarget] = useState(null);
  const lastViewed = localStorage.getItem(LAST_KEY);

  return (
    <>
      <StyleCatalogue
        title="Layouts"
        intro="Choose a style to see its layout files"
        styles={stylesList}
        isLoading={isLoading}
        error={error}
        onRefresh={refresh}
        storageKey="layouts"
        openLabel="Open Layouts"
        onOpen={({ style_id, style_no }) => {
          localStorage.setItem(LAST_KEY, style_id);
          navigate(`/layout/${style_id}`, { state: { styleNo: style_no } });
        }}
        getFacts={getFacts}
        getNote={({ style_id }) =>
          String(style_id) === lastViewed && "Last viewed"
        }
        getWarning={({ attachment_count }) =>
          !Number(attachment_count) && "No layout files yet"
        }
        renderAction={(style) => (
          <button
            type="button"
            className="icon-btn p-2"
            title="Upload layout"
            aria-label={`Upload layout for ${style.style_no}`}
            onClick={() => setTarget(style)}
          >
            <LuUpload size={16} />
          </button>
        )}
        emptyText="Styles appear here once they are added."
      />

      {target && (
        <MediaUploadDialog
          title="Upload layout"
          types={["techpack"]}
          target={{ styleId: target.style_id, styleNo: target.style_no }}
          onUploaded={refresh}
          onClose={() => setTarget(null)}
        />
      )}
    </>
  );
};

export default Layouts;
