import CollectionPage from "../components/collections/CollectionPage";
import { FOLDER_KINDS } from "../data/folderKinds";

const AttachmentMediaPage = () => <CollectionPage kind={FOLDER_KINDS.attachment} />;

export default AttachmentMediaPage;
