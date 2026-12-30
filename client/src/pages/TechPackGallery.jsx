import { LuFolderSearch } from "react-icons/lu";
import { Link, useLocation } from "react-router-dom";
import TechPackList from "../components/media/TechPackList";
import PageHeader from "../components/PageHeader";
import { EmptyState } from "../components/ui/States";

const TechPackGallery = () => {
  const { state } = useLocation();
  if (state?.styleId) {
    return (
      <TechPackList
        styleId={state.styleId}
        style={state.styleNo && { style_no: state.styleNo }}
        backTo="/Layout"
      />
    );
  }
  return (
    <div className="px-4 py-6 md:px-8">
      <PageHeader title="Tech packs" />
      <div className="mt-6">
        <EmptyState
          icon={<LuFolderSearch size={22} />}
          title="No style chosen"
          text="Choose a style in Layouts to see its files."
        >
          <Link to="/Layout" className="btn btn-primary">
            Go to Layouts
          </Link>
        </EmptyState>
      </div>
    </div>
  );
};

export default TechPackGallery;
