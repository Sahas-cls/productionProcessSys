import SweetAlert from "sweetalert2";

const Toast = SweetAlert.mixin({
  toast: true,
  position: "bottom-end",
  showConfirmButton: false,
  showCloseButton: true,
  timer: 3500,
  didOpen: (element) => {
    element.addEventListener("mouseenter", SweetAlert.stopTimer);
    element.addEventListener("mouseleave", SweetAlert.resumeTimer);
  },
});

const isPlainSuccess = (options) =>
  options?.icon === "success" &&
  !options.showCancelButton &&
  !options.showDenyButton &&
  !options.input &&
  !options.html &&
  !options.toast;

// Drop-in replacement for the sweetalert2 import. A success message with
// nothing to decide becomes a toast, so nobody has to click OK to keep working.
// It resolves at once because the code after it should not wait for the toast.
export default class Dialog extends SweetAlert {
  static fire(...args) {
    const options =
      typeof args[0] === "object"
        ? args[0]
        : { title: args[0], text: args[1], icon: args[2] };
    if (!isPlainSuccess(options)) return SweetAlert.fire(options);

    Toast.fire({ icon: "success", title: options.title, text: options.text });
    return Promise.resolve({
      isConfirmed: true,
      isDenied: false,
      isDismissed: false,
      value: true,
    });
  }
}

export const toastSuccess = (title, text) =>
  Toast.fire({ icon: "success", title, text });

export const toastError = (title, text) =>
  Toast.fire({ icon: "error", title, text, timer: 7000 });

export const confirmDelete = async (title, text) => {
  const result = await SweetAlert.fire({
    title,
    text,
    showCancelButton: true,
    confirmButtonText: "Delete",
    reverseButtons: true,
    focusCancel: true,
    customClass: { confirmButton: "swal-danger" },
  });
  return result.isConfirmed;
};

// Returns the trimmed name, or null when cancelled
export const promptName = async ({ title, value = "", confirmText, onSubmit }) => {
  const result = await SweetAlert.fire({
    title,
    input: "text",
    inputLabel: "Folder name",
    inputValue: value,
    inputPlaceholder: "For example, Collar attachments",
    inputAttributes: { maxlength: 50 },
    showCancelButton: true,
    reverseButtons: true,
    confirmButtonText: confirmText,
    showLoaderOnConfirm: true,
    allowOutsideClick: () => !SweetAlert.isLoading(),
    inputValidator: (input) =>
      input.trim().length < 3 ? "Use at least 3 characters" : undefined,
    preConfirm: async (input) => {
      const error = await onSubmit(input.trim());
      if (error) SweetAlert.showValidationMessage(error);
      return error ? false : input.trim();
    },
  });
  return result.isConfirmed ? result.value : null;
};
