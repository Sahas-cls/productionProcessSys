import MediaBrowser from "../components/MediaBrowser";
import { FOLDER_KINDS } from "../data/folderKinds";

const AttachmentMediaPage = () => <MediaBrowser kind={FOLDER_KINDS.attachment} />;

export default AttachmentMediaPage;
