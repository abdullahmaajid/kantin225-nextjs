"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import type { OrderRow } from "@/lib/db";
import { Printer, FileSpreadsheet, Clock } from "lucide-react";

const formatRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

export default function RekapPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);

  const loadOrders = useCallback(async (s: string, e: string) => {
    const qs = s && e ? `?start_date=${s}&end_date=${e}` : "";
    const res = await fetch(`/api/orders${qs}`);
    if (res.ok) {
      const data = await res.json();
      setOrders(data.orders || []);
      setPage(1);
    }
  }, []);

  useEffect(() => {
    loadOrders(startDate, endDate);
  }, [loadOrders, startDate, endDate]);

  const today = new Date().toISOString().slice(0, 10);
  const d7 = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);
  const m1 = today.slice(0, 8) + "01";

  const perPage = 3;
  const totalPages = Math.max(1, Math.ceil(orders.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paged = orders.slice((safePage - 1) * perPage, safePage * perPage);

  const totalRevenue = orders.reduce((s, o) => s + Number(o.total_price), 0);
  const cashCount = orders.filter((o) => o.payment_method === "cash").length;
  const tfCount = orders.filter((o) => o.payment_method !== "cash").length;

  function exportCsv() {
    const rows = [["ID Order", "Pelanggan", "Tanggal", "Metode", "Total", "Bayar", "Kembali", "Menu", "Qty", "Subtotal"]];
    for (const o of orders) {
      for (const it of o.items || []) {
        rows.push([
          String(o.id),
          o.customer_name,
          o.date,
          o.payment_method,
          String(o.total_price),
          String(o.amount_paid),
          String(o.change_due),
          it.item_name,
          String(it.quantity),
          String(it.total),
        ]);
      }
    }
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Rekap_Kantin225_${today}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell username="kasir">
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">Rekap Penjualan</h1>
            <p className="text-sm text-stone-500 mt-0.5">Riwayat transaksi terbaru, cetak ulang struk, dan ekspor laporan.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { label: "Hari Ini", s: today, e: today },
              { label: "7 Hari", s: d7, e: today },
              { label: "Bulan Ini", s: m1, e: today },
              { label: "Semua", s: "", e: "" },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setStartDate(p.s);
                  setEndDate(p.e);
                }}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  startDate === p.s && endDate === p.e
                    ? "bg-stone-900 text-white border-stone-900"
                    : "bg-stone-50 text-stone-700 border-stone-200"
                }`}
              >
                {p.label}
              </button>
            ))}
            <Link
              href="/print"
              className="px-4 py-2.5 bg-stone-900 text-white text-sm font-bold rounded-xl inline-flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              <span>Struk Terbaru</span>
            </Link>
            <button
              type="button"
              onClick={exportCsv}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl inline-flex items-center gap-2 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export Excel</span>
            </button>
          </div>
        </div>

        {orders.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-3xl border border-stone-200/80 p-5">
              <span className="text-xs uppercase font-bold text-stone-400 block">Jumlah Transaksi</span>
              <span className="text-2xl font-extrabold text-stone-900 tabular-nums">{orders.length} Order</span>
            </div>
            <div className="bg-white rounded-3xl border border-stone-200/80 p-5">
              <span className="text-xs uppercase font-bold text-stone-400 block">Total Omzet</span>
              <span className="text-2xl font-extrabold text-red-600 tabular-nums">{formatRp(totalRevenue)}</span>
            </div>
            <div className="bg-white rounded-3xl border border-stone-200/80 p-5">
              <span className="text-xs uppercase font-bold text-stone-400 block">Metode Pembayaran</span>
              <span className="text-base font-extrabold text-stone-800">
                {cashCount} Tunai &bull; {tfCount} QRIS / TF
              </span>
            </div>
          </div>
        )}

        {/* 3 columns side-by-side */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
          {paged.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2 border-b border-stone-100 pb-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-lg bg-stone-900 text-white text-xs font-extrabold">
                        #{order.id}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-lg text-xs font-bold uppercase ${
                          order.payment_method === "cash"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {order.payment_method === "cash" ? "Tunai" : "QRIS / TF"}
                      </span>
                    </div>
                    <h3 className="text-lg font-extrabold text-stone-900 mt-1.5 truncate">{order.customer_name}</h3>
                    <p className="text-[11px] text-stone-400 mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {order.date}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xl font-extrabold text-red-600 tabular-nums">
                      {formatRp(order.total_price)}
                    </div>
                    <Link
                      href={`/print?order_id=${order.id}`}
                      className="mt-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-red-600 text-stone-700 hover:text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Struk</span>
                    </Link>
                  </div>
                </div>

                <div className="divide-y divide-stone-100 text-sm">
                  {(order.items || []).map((item) => (
                    <div key={item.id} className="py-2 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-bold text-stone-800 block truncate">{item.item_name}</span>
                        <span className="text-xs text-stone-400 tabular-nums">
                          {item.quantity} &times; {formatRp(item.price)}
                        </span>
                      </div>
                      <span className="font-extrabold text-stone-900 tabular-nums shrink-0">
                        {formatRp(item.total)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-dashed border-stone-200 flex items-center justify-between text-xs text-stone-500 tabular-nums">
                <span>
                  Bayar: <strong className="text-stone-800">{formatRp(order.amount_paid)}</strong>
                </span>
                <span>
                  Kembali: <strong className="text-emerald-700">{formatRp(order.change_due)}</strong>
                </span>
              </div>
            </div>
          ))}
        </div>

        {totalPages > 1 && (
          <div className="bg-white rounded-2xl border border-stone-200/80 px-5 py-4 flex items-center justify-between">
            <span className="text-sm text-stone-500">
              Hal <strong>{safePage}</strong> / {totalPages} ({orders.length} transaksi)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-4 py-2 rounded-xl bg-stone-900 disabled:bg-stone-100 disabled:text-stone-400 text-white text-sm font-bold cursor-pointer"
              >
                Sebelumnya
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-4 py-2 rounded-xl bg-red-600 disabled:bg-stone-100 disabled:text-stone-400 text-white text-sm font-bold cursor-pointer"
              >
                Berikutnya
              </button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
