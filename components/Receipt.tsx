"use client";

import { Transaction } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { jsPDF } from "jspdf";

interface ReceiptProps {
  transaction: Transaction;
  onClose: () => void;
}

export default function Receipt({ transaction, onClose }: ReceiptProps) {
  const generatePDF = () => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a6",
    });

    // Set font
    doc.setFont("courier", "normal");

    // Header
    doc.setFontSize(16);
    doc.text("DIESEL DISPENSER", 52.5, 15, { align: "center" });
    doc.setFontSize(10);
    doc.text("TRANSACTION RECEIPT", 52.5, 22, { align: "center" });

    // Line separator
    doc.setLineWidth(0.5);
    doc.line(10, 25, 95, 25);

    // Transaction details
    doc.setFontSize(9);
    let yPos = 35;

    doc.text("Receipt No:", 10, yPos);
    doc.text(transaction.id.substring(0, 12).toUpperCase(), 65, yPos, {
      align: "right",
    });
    yPos += 7;

    doc.text("Date:", 10, yPos);
    doc.text(formatDate(transaction.createdAt), 65, yPos, { align: "right" });
    yPos += 7;

    doc.text("Customer:", 10, yPos);
    doc.text(transaction.userName, 65, yPos, { align: "right" });
    yPos += 10;

    // Line separator
    doc.line(10, yPos, 95, yPos);
    yPos += 7;

    // Items
    doc.setFontSize(10);
    doc.text("Item", 10, yPos);
    doc.text("Qty", 45, yPos);
    doc.text("Amount", 95, yPos, { align: "right" });
    yPos += 7;

    doc.setFontSize(9);
    doc.text("Diesel Fuel", 10, yPos);
    doc.text(`${transaction.litres}L`, 45, yPos);
    doc.text(formatCurrency(transaction.amount), 95, yPos, { align: "right" });
    yPos += 10;

    // Line separator
    doc.line(10, yPos, 95, yPos);
    yPos += 7;

    // Totals
    doc.setFontSize(10);
    doc.text("Previous Balance:", 10, yPos);
    doc.text(formatCurrency(transaction.previousBalance), 95, yPos, {
      align: "right",
    });
    yPos += 7;

    doc.text("Amount Paid:", 10, yPos);
    doc.text(formatCurrency(transaction.amount), 95, yPos, { align: "right" });
    yPos += 7;

    doc.setFont("courier", "bold");
    doc.text("New Balance:", 10, yPos);
    doc.text(formatCurrency(transaction.newBalance), 95, yPos, {
      align: "right",
    });
    yPos += 10;

    // Line separator
    doc.line(10, yPos, 95, yPos);
    yPos += 10;

    // Footer
    doc.setFont("courier", "normal");
    doc.setFontSize(8);
    doc.text("Thank you for your business!", 52.5, yPos, { align: "center" });
    yPos += 5;
    doc.text("Drive Safe", 52.5, yPos, { align: "center" });

    // Save PDF
    doc.save(`receipt-${transaction.id.substring(0, 8)}.pdf`);
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="card max-w-md w-full p-8 relative corner-accent">
        <div className="text-center mb-8">
          <h2 className="font-industrial text-3xl text-warning-500 mb-2">
            TRANSACTION RECEIPT
          </h2>
          <div className="h-0.5 bg-warning-500/30 w-full" />
        </div>

        <div className="space-y-4 font-mono text-sm">
          <div className="flex justify-between">
            <span className="text-diesel-400">Receipt No:</span>
            <span className="text-diesel-100 font-bold">
              {transaction.id.substring(0, 12).toUpperCase()}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-diesel-400">Date:</span>
            <span className="text-diesel-100">
              {formatDate(transaction.createdAt)}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-diesel-400">Customer:</span>
            <span className="text-diesel-100">{transaction.userName}</span>
          </div>

          <div className="h-0.5 bg-diesel-600 my-4" />

          <div className="bg-diesel-900 p-4 border-l-4 border-warning-500">
            <div className="flex justify-between mb-2">
              <span className="text-diesel-400">Diesel Fuel:</span>
              <span className="text-diesel-100">
                {transaction.litres} Litres
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-diesel-400">Amount:</span>
              <span className="text-warning-500 font-bold text-lg">
                {formatCurrency(transaction.amount)}
              </span>
            </div>
          </div>

          <div className="h-0.5 bg-diesel-600 my-4" />

          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-diesel-400">Previous Balance:</span>
              <span className="text-diesel-100">
                {formatCurrency(transaction.previousBalance)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-diesel-400">Amount Paid:</span>
              <span className="text-danger-500">
                -{formatCurrency(transaction.amount)}
              </span>
            </div>
            <div className="flex justify-between text-lg">
              <span className="text-diesel-300 font-bold">New Balance:</span>
              <span className="text-success-500 font-bold">
                {formatCurrency(transaction.newBalance)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex gap-4">
          <button onClick={generatePDF} className="btn-primary flex-1">
            Download PDF
          </button>
          <button onClick={onClose} className="btn-secondary flex-1">
            Close
          </button>
        </div>

        <div className="text-center mt-6 text-diesel-500 text-xs font-mono">
          <p>Thank you for your business!</p>
          <p className="text-warning-500">DRIVE SAFE</p>
        </div>
      </div>
    </div>
  );
}
