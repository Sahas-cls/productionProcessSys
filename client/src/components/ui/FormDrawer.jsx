import { useEffect, useRef } from "react";
import { LuCircleAlert, LuLoaderCircle } from "react-icons/lu";
import { confirmDiscard } from "../../utils/dialogs";
import Drawer from "./Drawer";
import UploadProgress from "./UploadProgress";

// Drawer around a Formik form. Asks before typed changes are lost, and can't
// be closed while saving.
const FormDrawer = ({
  formik,
  saveLabel,
  saveError,
  // See UploadProgress, null while no file is sent
  progress,
  // False while the form has nothing to save yet
  canSave = true,
  onClose,
  children,
  ...drawer
}) => {
  const form = useRef(null);
  const checkedSubmit = useRef(0);
  const { isSubmitting, submitCount, isValid } = formik;

  // In a long form the problem can be out of sight
  useEffect(() => {
    if (isSubmitting || submitCount === checkedSubmit.current) return;
    checkedSubmit.current = submitCount;
    if (!isValid) {
      form.current.querySelector('[aria-invalid="true"]')?.focus();
    }
  }, [submitCount, isSubmitting, isValid]);
  useEffect(() => {
    if (saveError) {
      form.current.lastElementChild.scrollIntoView({ block: "nearest" });
    }
  }, [saveError]);
  const isUploading = Boolean(progress);
  useEffect(() => {
    if (isUploading) {
      form.current.lastElementChild.scrollIntoView({ block: "nearest" });
    }
  }, [isUploading]);

  const handleClose = async () => {
    if (!formik.dirty || (await confirmDiscard())) onClose();
  };

  return (
    <Drawer
      {...drawer}
      onClose={handleClose}
      canClose={!formik.isSubmitting}
      footer={
        <>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={formik.isSubmitting}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="drawer-form"
            className="btn btn-primary"
            disabled={formik.isSubmitting || !canSave}
          >
            {formik.isSubmitting && (
              <LuLoaderCircle size={16} className="animate-spin" />
            )}
            {formik.isSubmitting ? "Saving..." : saveLabel}
          </button>
        </>
      }
    >
      <form
        ref={form}
        id="drawer-form"
        noValidate
        className="space-y-5"
        onSubmit={formik.handleSubmit}
      >
        {children}
        {progress && <UploadProgress {...progress} />}
        {saveError && (
          <p
            role="alert"
            className="flex gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
          >
            <LuCircleAlert size={18} className="mt-px shrink-0" />
            {saveError}
          </p>
        )}
      </form>
    </Drawer>
  );
};

export default FormDrawer;
