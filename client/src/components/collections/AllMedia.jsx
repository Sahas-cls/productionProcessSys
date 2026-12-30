import { useEffect } from "react";
import { useNavigationType, useOutletContext } from "react-router-dom";
import { LuImages } from "react-icons/lu";
import { useScrollReturn } from "../../hooks/useScrollReturn";
import BackLink from "../ui/BackLink";
import { EmptyState } from "../ui/States";
import MediaGallery from "./MediaGallery";

const TITLE = "All shared media";

// Files of all collections in one gallery
const AllMedia = ({ kind, items, ...gallery }) => {
  const setPageName = useOutletContext();
  const isReturning = useNavigationType() === "POP";
  useScrollReturn(true);

  useEffect(() => {
    if (!isReturning) window.scrollTo(0, 0);
    // Only when the page opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setPageName({ title: TITLE, parent: { title: kind.title, path: kind.path } });
    return () => setPageName(null);
  }, [kind, setPageName]);

  return (
    <div className="px-4 py-5 md:px-8">
      <BackLink to={kind.path} />
      <p className="eyebrow">{kind.title}</p>
      <h1 className="page-title mt-0.5">{TITLE}</h1>
      <p className="mt-1 text-sm text-gray-600">Photos and videos of all collections</p>
      {items.length > 0 ? (
        <MediaGallery items={items} {...gallery} />
      ) : (
        <div className="mt-5">
          <EmptyState
            icon={<LuImages size={22} />}
            title="No files yet"
            text="Photos and videos appear here once they are uploaded to a collection."
          />
        </div>
      )}
    </div>
  );
};

export default AllMedia;
