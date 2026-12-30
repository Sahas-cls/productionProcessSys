import CollectionBrowser from "../components/collections/CollectionBrowser";
import { FOLDER_KINDS } from "../data/folderKinds";

const AttachmentPage = () => <CollectionBrowser kind={FOLDER_KINDS.attachment} />;

export default AttachmentPage;
