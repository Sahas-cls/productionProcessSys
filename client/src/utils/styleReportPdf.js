import jsPDF from "jspdf";

// Saves the style summary report. operations: the answer of getStylesMo
export const saveStyleReport = (operations) => {
  const doc = new jsPDF();

  // Add header
  doc.setFontSize(20);
  doc.setTextColor(40, 40, 40);
  doc.text("Style Summary Report", 105, 15, { align: "center" });

  // Add style information
  doc.setFontSize(12);
  doc.setTextColor(80, 80, 80);
  doc.text(`Style No: ${operations.style_no}`, 20, 25);
  doc.text(`Style Name: ${operations.style_name}`, 20, 30);
  doc.text(`Description: ${operations.style_description}`, 20, 35);

  // Add PO information
  doc.text(`PO Number: ${operations.po_number}`, 20, 45);

  // Add generation date
  doc.setFontSize(10);
  doc.setTextColor(150, 150, 150);
  doc.text(
    `Report generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`,
    105,
    280,
    { align: "center" },
  );

  let yPosition = 60;

  // Add operations
  doc.setFontSize(14);
  doc.setTextColor(40, 40, 40);
  doc.text("Operations", 20, yPosition);
  yPosition += 10;

  if (operations.operations && operations.operations.length > 0) {
    operations.operations.forEach((operation, opIndex) => {
      if (yPosition > 250) {
        doc.addPage();
        yPosition = 20;
      }

      doc.setFontSize(12);
      doc.setTextColor(60, 60, 60);
      doc.text(
        `${opIndex + 1}. ${operation.operation_name}`,
        20,
        yPosition,
      );
      yPosition += 7;

      if (operation.subOperations && operation.subOperations.length > 0) {
        operation.subOperations.forEach((subOp) => {
          if (yPosition > 250) {
            doc.addPage();
            yPosition = 20;
          }

          doc.setFontSize(12);
          doc.setTextColor(80, 80, 80);
          doc.text(
            `   Sub-operation: ${subOp.sub_operation_name} (${subOp.sub_operation_number})`,
            25,
            yPosition,
          );
          yPosition += 5;
          doc.text(
            `   SMV: ${subOp.smv} | Needle Count: ${subOp.needle_count}`,
            25,
            yPosition,
          );
          yPosition += 5;

          // Add all details in a more compact way
          const details = [];

          if (subOp.machines?.length > 0) {
            details.push(
              `Machines: ${subOp.machines
                .map((m) => `${m.machine_name} (${m.machine_type})`)
                .join(", ")}`,
            );
          }

          if (subOp.needle_types?.length > 0) {
            details.push(
              `Needle Types: ${subOp.needle_types
                .map((nt) => nt.type)
                .join(", ")}`,
            );
          }

          if (subOp.needle_treads?.length > 0) {
            details.push(
              `Needle Threads: ${subOp.needle_treads
                .map((nt) => nt.tread)
                .join(", ")}`,
            );
          }

          if (subOp.needle_loopers?.length > 0) {
            details.push(
              `Needle Loopers: ${subOp.needle_loopers
                .map((nl) => nl.looper_type)
                .join(", ")}`,
            );
          }

          details.forEach((detail) => {
            if (yPosition > 250) {
              doc.addPage();
              yPosition = 20;
            }
            doc.text(`   ${detail}`, 25, yPosition);
            yPosition += 5;
          });

          if (subOp.remark) {
            if (yPosition > 250) {
              doc.addPage();
              yPosition = 20;
            }
            doc.setTextColor(100, 100, 100);
            doc.setFont("helvetica", "bold");
            doc.text(`   Remark: ${subOp.remark}`, 25, yPosition);
            doc.setFont("helvetica", "normal");
            yPosition += 7;
          }

          yPosition += 3;
        });
      } else {
        doc.text("   No sub-operations found", 25, yPosition);
        yPosition += 7;
      }

      yPosition += 5;
    });
  } else {
    doc.text("No operations found", 20, yPosition);
  }

  doc.save(`${operations.style_no}_${operations.po_number}_summary.pdf`);
};
