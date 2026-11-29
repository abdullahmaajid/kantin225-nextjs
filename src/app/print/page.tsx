"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import AppShell from "@/components/AppShell";
import type { OrderRow } from "@/lib/db";
import { Printer, FileDown } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const formatRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

function PrintContent() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get("order_id");
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(initialId ? Number(initialId) : null);

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => r.json())
      .then((d) => {
        const list: OrderRow[] = (d.orders || []).map((o: OrderRow) => ({ ...o, id: Number(o.id) }));
        setOrders(list);
        if (!initialId && list.length > 0) {
          setSelectedId(Number(list[0].id));
        }
      });
  }, [initialId]);

  const selected = orders.find((o) => Number(o.id) === Number(selectedId)) || null;

  function generatePDF() {
    if (!selected) return;
    const items = selected.items || [];
    const h = Math.max(135, 98 + items.length * 8);
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: [80, h] });

    const drawDash = (y: number) => {
      doc.setDrawColor(200, 195, 190);
      doc.setLineWidth(0.3);
      doc.setLineDashPattern([1.2, 1.2], 0);
      doc.line(6, y, 74, y);
      doc.setLineDashPattern([], 0);
    };

    const renderBody = () => {
      doc.setTextColor(28, 25, 23);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("KANTIN 225", 40, 23, { align: "center" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(120, 113, 108);
      doc.text("Jl. Tegal Arum No.225, Gamping Kidul,", 40, 27, { align: "center" });
      doc.text("Sleman, Yogyakarta 55291", 40, 30, { align: "center" });

      drawDash(33.5);

      const meta = [
        ["No. Struk", `#${selected.id}`],
        ["Tanggal", selected.date],
        ["Pelanggan", selected.customer_name],
        ["Pembayaran", selected.payment_method.toUpperCase()],
      ];
      let y = 38;
      doc.setFontSize(7.5);
      for (const [k, v] of meta) {
        doc.setFont("helvetica", "normal");
        doc.setTextColor(120, 113, 108);
        doc.text(k, 6, y);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(28, 25, 23);
        doc.text(String(v), 74, y, { align: "right" });
        y += 4.3;
      }

      drawDash(y - 1);

      autoTable(doc, {
        startY: y + 1.5,
        margin: { left: 6, right: 6 },
        theme: "plain",
        styles: { font: "helvetica", fontSize: 7.5, cellPadding: 1.8, textColor: [28, 25, 23] },
        headStyles: { fillColor: [28, 25, 23], textColor: [255, 255, 255], fontStyle: "bold", fontSize: 7.2 },
        alternateRowStyles: { fillColor: [250, 248, 246] },
        columnStyles: {
          0: { cellWidth: 36, halign: "left" },
          1: { cellWidth: 10, halign: "center" },
          2: { cellWidth: 22, halign: "right", fontStyle: "bold" },
        },
        head: [["Menu", "Qty", "Subtotal"]],
        body: items.map((i) => [i.item_name, i.quantity, formatRp(i.total)]),
      });

      const lastY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 3;
      drawDash(lastY);
      let ty = lastY + 5;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.text("TOTAL", 6, ty);
      doc.setTextColor(200, 30, 30);
      doc.text(formatRp(selected.total_price), 74, ty, { align: "right" });

      ty += 5;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.8);
      doc.setTextColor(87, 83, 78);
      doc.text("Bayar", 6, ty);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(28, 25, 23);
      doc.text(formatRp(selected.amount_paid), 74, ty, { align: "right" });

      ty += 4.5;
      doc.setFont("helvetica", "normal");
      doc.setTextColor(87, 83, 78);
      doc.text("Kembali", 6, ty);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(5, 150, 105);
      doc.text(formatRp(selected.change_due), 74, ty, { align: "right" });

      ty += 4.5;
      drawDash(ty);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(28, 25, 23);
      doc.text("Terima kasih atas kunjungan Anda!", 40, ty + 5.5, { align: "center" });

      doc.save(`Struk_Kantin225_#${selected.id}.pdf`);
    };

    const img = new window.Image();
    img.src = "/image/K3MERAH.png";
    img.onload = () => {
      doc.addImage(img, "PNG", 34, 6, 12, 12);
      renderBody();
    };
    img.onerror = renderBody;
  }

  return (
    <div className="w-full space-y-6">
      <div className="no-print bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">Cetak Struk Pesanan</h1>
          <p className="text-sm text-stone-500 mt-0.5">Pilih transaksi untuk mencetak langsung atau mengunduh PDF.</p>
        </div>
        <select
          value={selectedId ?? ""}
          onChange={(e) => setSelectedId(Number(e.target.value))}
          className="px-4 py-3 text-sm font-semibold border border-stone-200 rounded-2xl bg-stone-50"
        >
          {orders.map((o) => (
            <option key={o.id} value={o.id}>
              #{o.id} - {o.customer_name} ({o.date})
            </option>
          ))}
        </select>
      </div>

      {selected && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-7 bg-white rounded-3xl border border-stone-200 shadow-lg p-8 max-w-md mx-auto w-full space-y-5">
            <div className="text-center space-y-1.5 pb-4 border-b-2 border-dashed border-stone-200">
              <img src="/image/K3MERAH.png" alt="Kantin 225" className="w-14 h-14 object-contain mx-auto" />
              <h2 className="font-extrabold text-xl text-stone-900">KANTIN 225</h2>
              <p className="text-xs text-stone-500">Jl. Tegal Arum No.225, Gamping Kidul, Sleman, Yogyakarta</p>
            </div>
            <div className="grid grid-cols-2 gap-y-2 text-sm">
              <span className="text-stone-400">No. Struk</span>
              <span className="font-extrabold text-right">#{selected.id}</span>
              <span className="text-stone-400">Pelanggan</span>
              <span className="font-extrabold text-right">{selected.customer_name}</span>
              <span className="text-stone-400">Tanggal</span>
              <span className="text-right">{selected.date}</span>
              <span className="text-stone-400">Metode</span>
              <span className="uppercase font-extrabold text-right">{selected.payment_method}</span>
            </div>
            <table className="w-full text-sm border-t-2 border-b-2 border-dashed border-stone-200">
              <thead>
                <tr className="text-stone-400 border-b border-stone-100 text-xs uppercase">
                  <th className="py-2.5 text-left font-bold">Item</th>
                  <th className="py-2.5 text-center font-bold">Qty</th>
                  <th className="py-2.5 text-right font-bold">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {(selected.items || []).map((i) => (
                  <tr key={i.id}>
                    <td className="py-2.5 font-semibold">{i.item_name}</td>
                    <td className="py-2.5 text-center font-bold tabular-nums">{i.quantity}</td>
                    <td className="py-2.5 text-right font-bold tabular-nums">{formatRp(i.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="space-y-1.5">
              <div className="flex justify-between font-extrabold text-xl">
                <span>Total</span>
                <span className="text-red-600 tabular-nums">{formatRp(selected.total_price)}</span>
              </div>
              <div className="flex justify-between text-sm text-stone-500 tabular-nums">
                <span>Bayar</span>
                <span className="font-semibold text-stone-800">{formatRp(selected.amount_paid)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-emerald-700 tabular-nums">
                <span>Kembalian</span>
                <span>{formatRp(selected.change_due)}</span>
              </div>
            </div>
          </div>

          <div className="no-print md:col-span-5 bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 space-y-4">
            <h3 className="font-extrabold text-lg text-stone-900">Opsi Cetak</h3>
            <button
              type="button"
              onClick={() => window.print()}
              className="w-full py-4 bg-stone-900 hover:bg-stone-800 text-white font-extrabold rounded-2xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-5 h-5" />
              <span>Cetak Langsung (Printer)</span>
            </button>
            <button
              type="button"
              onClick={generatePDF}
              className="w-full py-4 bg-red-600 hover:bg-red-700 text-white font-extrabold rounded-2xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <FileDown className="w-5 h-5" />
              <span>Download Struk PDF</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PrintPage() {
  return (
    <AppShell username="kasir">
      <Suspense fallback={<div className="p-8 text-stone-500">Memuat struk...</div>}>
        <PrintContent />
      </Suspense>
    </AppShell>
  );
}
