"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Filler,
  Tooltip,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";
import { Wallet, Receipt, Users, UtensilsCrossed, Flame, UserCheck, TrendingUp } from "lucide-react";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Filler, Tooltip);

interface DashboardData {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalUniqueMenu: number;
  customerPayments: { customer_name: string; total_orders: number; total_harga: number }[];
  bestSellingMenu: { item_name: string; total_quantity_ordered: number }[];
  dailyRevenue: { order_date: string; total_revenue: number }[];
  monthlyRevenue: { order_month: string; total_revenue: number }[];
  annualRevenue: { order_year: number; total_revenue: number }[];
}

const formatRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

export default function DashboardPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState("2024-01-01");
  const [endDate, setEndDate] = useState(today);
  const [tab, setTab] = useState<"charts" | "customers" | "bestsellers">("charts");
  const [data, setData] = useState<DashboardData | null>(null);
  const [username, setUsername] = useState("kasir");

  const loadData = useCallback(async (s: string, e: string) => {
    const res = await fetch(`/api/dashboard?start_date=${s}&end_date=${e}`);
    if (res.ok) setData(await res.json());
  }, []);

  useEffect(() => {
    loadData(startDate, endDate);
    fetch("/api/menu").catch(() => {});
    setUsername(document.cookie.includes("kantin225_session") ? "kasir" : "kasir");
  }, [loadData, startDate, endDate]);

  const d7 = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);
  const m1 = today.slice(0, 8) + "01";

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx: { raw: unknown }) => formatRp(Number(ctx.raw)),
        },
      },
    },
  };

  const maxQty = Math.max(1, ...(data?.bestSellingMenu.map((b) => b.total_quantity_ordered) ?? [1]));

  return (
    <DashboardShell username={username}>
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-stone-200/80 shadow-[0_2px_12px_-4px_rgba(28,25,23,0.06)] p-6 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">Dashboard Analitik</h1>
            <p className="text-sm text-stone-500 mt-0.5">Pantau performa penjualan, pelanggan setia, dan menu terlaris.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { label: "Hari Ini", s: today, e: today },
              { label: "7 Hari", s: d7, e: today },
              { label: "Bulan Ini", s: m1, e: today },
              { label: "Semua", s: "2024-01-01", e: today },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setStartDate(p.s);
                  setEndDate(p.e);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  startDate === p.s && endDate === p.e
                    ? "bg-stone-900 text-white border-stone-900"
                    : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-red-50"
                }`}
              >
                {p.label}
              </button>
            ))}
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-2 border border-stone-200 rounded-xl bg-stone-50 text-sm"
            />
            <span className="text-stone-400 text-sm font-semibold">s/d</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-2 border border-stone-200 rounded-xl bg-stone-50 text-sm"
            />
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-xs flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-red-600 text-white flex items-center justify-center shrink-0">
              <Wallet className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="text-xs text-stone-400 uppercase font-bold">Total Pendapatan</div>
              <div className="text-2xl font-extrabold text-stone-900 tabular-nums truncate">
                {formatRp(data?.totalRevenue ?? 0)}
              </div>
            </div>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-xs flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0">
              <Receipt className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs text-stone-400 uppercase font-bold">Total Pesanan</div>
              <div className="text-2xl font-extrabold text-stone-900 tabular-nums">
                {data?.totalOrders ?? 0} Order
              </div>
            </div>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-xs flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs text-stone-400 uppercase font-bold">Pelanggan Unik</div>
              <div className="text-2xl font-extrabold text-stone-900 tabular-nums">
                {data?.totalCustomers ?? 0} Orang
              </div>
            </div>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-xs flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-stone-900 text-white flex items-center justify-center shrink-0">
              <UtensilsCrossed className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs text-stone-400 uppercase font-bold">Menu Terjual</div>
              <div className="text-2xl font-extrabold text-stone-900 tabular-nums">
                {data?.totalUniqueMenu ?? 0} Jenis
              </div>
            </div>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("charts")}
            className={`px-5 py-3 rounded-2xl font-bold text-sm inline-flex items-center gap-2 cursor-pointer ${
              tab === "charts" ? "bg-stone-900 text-white" : "bg-white border border-stone-200 text-stone-700"
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Grafik Pendapatan</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("customers")}
            className={`px-5 py-3 rounded-2xl font-bold text-sm inline-flex items-center gap-2 cursor-pointer ${
              tab === "customers" ? "bg-stone-900 text-white" : "bg-white border border-stone-200 text-stone-700"
            }`}
          >
            <UserCheck className="w-4 h-4 text-red-600" />
            <span>Pelanggan Teratas</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("bestsellers")}
            className={`px-5 py-3 rounded-2xl font-bold text-sm inline-flex items-center gap-2 cursor-pointer ${
              tab === "bestsellers" ? "bg-stone-900 text-white" : "bg-white border border-stone-200 text-stone-700"
            }`}
          >
            <Flame className="w-4 h-4 text-amber-500" />
            <span>Menu Paling Laris</span>
          </button>
        </div>

        {tab === "charts" && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs">
              <h2 className="font-extrabold text-stone-900 text-lg mb-4">Tren Pendapatan Harian</h2>
              <div className="h-72">
                <Line
                  data={{
                    labels: (data?.dailyRevenue ?? []).map((d) => d.order_date),
                    datasets: [
                      {
                        label: "Pendapatan",
                        data: (data?.dailyRevenue ?? []).map((d) => d.total_revenue),
                        borderColor: "#dc2626",
                        backgroundColor: "rgba(220,38,38,0.12)",
                        fill: true,
                        tension: 0.35,
                      },
                    ],
                  }}
                  options={chartOptions}
                />
              </div>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs">
              <h2 className="font-extrabold text-stone-900 text-lg mb-4">Pendapatan Bulanan</h2>
              <div className="h-72">
                <Bar
                  data={{
                    labels: (data?.monthlyRevenue ?? []).map((d) => d.order_month),
                    datasets: [
                      {
                        label: "Pendapatan",
                        data: (data?.monthlyRevenue ?? []).map((d) => d.total_revenue),
                        backgroundColor: "#dc2626",
                        borderRadius: 8,
                      },
                    ],
                  }}
                  options={chartOptions}
                />
              </div>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs">
              <h2 className="font-extrabold text-stone-900 text-lg mb-4">Pendapatan Tahunan</h2>
              <div className="h-72">
                <Bar
                  data={{
                    labels: (data?.annualRevenue ?? []).map((d) => d.order_year),
                    datasets: [
                      {
                        label: "Pendapatan",
                        data: (data?.annualRevenue ?? []).map((d) => d.total_revenue),
                        backgroundColor: "#1c1917",
                        borderRadius: 8,
                      },
                    ],
                  }}
                  options={chartOptions}
                />
              </div>
            </div>
          </div>
        )}

        {tab === "customers" && (
          <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 overflow-x-auto">
            <h2 className="font-extrabold text-stone-900 text-lg mb-4">Pelanggan Teratas (Top 8)</h2>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-stone-400 text-xs uppercase">
                  <th className="py-2.5 font-bold">Pelanggan</th>
                  <th className="py-2.5 font-bold text-center">Order</th>
                  <th className="py-2.5 font-bold text-right">Total Belanja</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {(data?.customerPayments ?? []).map((cp) => (
                  <tr key={cp.customer_name}>
                    <td className="py-3 font-bold text-stone-800">{cp.customer_name}</td>
                    <td className="py-3 text-center">
                      <span className="px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 font-bold text-xs">
                        {cp.total_orders}x
                      </span>
                    </td>
                    <td className="py-3 text-right font-extrabold text-red-600 tabular-nums">
                      {formatRp(cp.total_harga)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "bestsellers" && (
          <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 space-y-3">
            <h2 className="font-extrabold text-stone-900 text-lg mb-2">Menu Paling Laris (Top 8)</h2>
            {(data?.bestSellingMenu ?? []).map((bm, idx) => (
              <div key={bm.item_name} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2.5 font-bold text-stone-800">
                    <span
                      className={`w-6 h-6 rounded-full inline-flex items-center justify-center text-xs font-extrabold ${
                        idx < 3 ? "bg-amber-100 text-amber-800" : "bg-stone-100 text-stone-600"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span>{bm.item_name}</span>
                  </div>
                  <span className="font-extrabold text-red-600 tabular-nums">
                    {bm.total_quantity_ordered} porsi
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-stone-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      idx === 0 ? "bg-red-600" : idx < 3 ? "bg-amber-500" : "bg-stone-400"
                    }`}
                    style={{ width: `${Math.round((bm.total_quantity_ordered / maxQty) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

import DashboardShell from "@/components/AppShell";
