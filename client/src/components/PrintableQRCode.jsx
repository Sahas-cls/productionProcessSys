import { useRef, useState } from "react";
import QRCode from "react-qr-code";
import { toPng } from "html-to-image";
import printJS from "print-js";
import { LuDownload, LuPrinter } from "react-icons/lu";
import { toastError } from "../utils/dialogs";

// QR label of a machine with its Print and Download actions.
// value: the content of the code. The number and name are only shown on
// screen, the printed label holds the code alone.
const PrintableQRCode = ({ value, number, name }) => {
  const label = useRef(null);
  const [isBusy, setIsBusy] = useState(false);

  const run = async (action, failure) => {
    setIsBusy(true);
    try {
      await action();
    } catch (error) {
      console.error("QR label error:", error);
      toastError(failure, "Please try again.");
    } finally {
      setIsBusy(false);
    }
  };

  // The picture keeps its size, so new labels match the printed ones
  const print = async () =>
    printJS({
      printable: await toPng(label.current, { skipFonts: true }),
      type: "image",
      style: "@page { size: auto; margin: 0mm; }",
    });

  const download = async () => {
    const link = document.createElement("a");
    link.href = await toPng(label.current, { skipFonts: true, pixelRatio: 4 });
    // Numbers such as CML/DN/001 can't be a file name
    link.download = `QR ${number.replace(/[\\/:*?"<>|]+/g, "-")}.png`;
    link.click();
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50 p-5 text-center">
      <div className="inline-block rounded-xl border border-gray-200 bg-white p-2 shadow-card">
        <div
          ref={label}
          role="img"
          aria-label={`QR code of machine ${number}`}
          style={{ background: "white", padding: 16, display: "inline-block" }}
        >
          <QRCode value={value} size={140} bgColor="#FFFFFF" fgColor="#13949A" />
        </div>
      </div>
      <p className="mt-3 text-[15px] font-semibold text-gray-900 [overflow-wrap:anywhere]">
        {number}
      </p>
      <p className="text-[13px] text-gray-600 [overflow-wrap:anywhere]">
        {name}
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          className="btn btn-secondary"
          disabled={isBusy}
          onClick={() => run(print, "QR label not printed")}
        >
          <LuPrinter size={16} />
          Print QR
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={isBusy}
          onClick={() => run(download, "QR label not downloaded")}
        >
          <LuDownload size={16} />
          Download PNG
        </button>
      </div>
    </div>
  );
};

export default PrintableQRCode;
