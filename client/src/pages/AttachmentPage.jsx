import FolderBrowser from "../components/FolderBrowser";
import { FOLDER_KINDS } from "../data/folderKinds";

const AttachmentPage = () => <FolderBrowser kind={FOLDER_KINDS.attachment} />;

export default AttachmentPage;
