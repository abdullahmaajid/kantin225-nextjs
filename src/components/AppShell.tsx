"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ShoppingBag,
  BarChart3,
  UtensilsCrossed,
  Receipt,
  Bot,
  LogOut,
  Plus,
  Menu,
  X,
} from "lucide-react";

interface AppShellProps {
  username: string;
  children: React.ReactNode;
}

const NAV_GROUPS = [
  {
    label: "Operasional Kasir",
    items: [{ href: "/", label: "Order / Kasir", icon: ShoppingBag, match: ["/"] }],
  },
  {
    label: "Manajemen & Laporan",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: BarChart3, match: ["/dashboard"] },
      { href: "/menu", label: "Kelola Menu", icon: UtensilsCrossed, match: ["/menu"] },
      { href: "/rekap", label: "Rekap & Struk", icon: Receipt, match: ["/rekap", "/print"] },
    ],
  },
  {
    label: "Bantuan Pintar",
    items: [{ href: "/chatai", label: "Asisten AI", icon: Bot, match: ["/chatai"] }],
  },
];

export default function AppShell({ username, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const todayFormatted = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="min-h-screen flex bg-[#F7F5F2] text-stone-800">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-stone-900 text-stone-100 transform ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 lg:sticky lg:top-0 lg:h-screen lg:flex lg:flex-col shadow-2xl shrink-0`}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-stone-800">
          <Link href="/" className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-red-600 to-red-700 p-2 flex items-center justify-center shadow-lg shadow-red-900/30">
              <img src="/image/K3PUTIH.png" alt="Kantin 225" className="w-full h-full object-contain" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-white block leading-none">
                Kantin 225
              </span>
              <span className="text-[11px] text-stone-400 font-semibold uppercase tracking-wider">
                F&amp;B POS Suite
              </span>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden w-9 h-9 rounded-xl bg-stone-800 text-stone-300 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-4 py-5 space-y-1.5 overflow-y-auto">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="pt-3 first:pt-0">
              <div className="px-4 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                {group.label}
              </div>
              <div className="space-y-1">
                {group.items.map((nav) => {
                  const active = nav.match.includes(pathname);
                  const Icon = nav.icon;
                  return (
                    <Link
                      key={nav.href}
                      href={nav.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-[15px] ${
                        active
                          ? "bg-red-600 text-white font-bold shadow-lg shadow-red-900/30"
                          : "text-stone-300 hover:bg-stone-800 hover:text-white font-medium"
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${active ? "text-white" : "text-stone-400"}`} />
                      <span>{nav.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-stone-800 bg-stone-950/50 text-xs text-stone-400">
          <div className="flex items-center justify-between px-2">
            <span>Kantin 225 POS</span>
            <span className="text-emerald-400 font-bold">&bull; Online</span>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white border-b border-stone-200/80 px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-900 text-white font-bold text-sm"
            >
              <Menu className="w-4 h-4" />
              <span>Menu</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 text-sm text-stone-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="font-semibold text-stone-700">{todayFormatted}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {pathname !== "/" && (
              <Link
                href="/"
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold shadow-sm inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Order Baru</span>
              </Link>
            )}

            <div className="flex items-center gap-2.5 pl-2.5 pr-3 py-1.5 rounded-xl bg-stone-100 border border-stone-200/80">
              <div className="w-7 h-7 rounded-full bg-red-600 text-white font-extrabold flex items-center justify-center text-xs uppercase shrink-0">
                {(username || "K").slice(0, 1)}
              </div>
              <div className="hidden sm:block leading-tight">
                <span className="text-[10px] text-stone-400 font-bold uppercase block">Kasir</span>
                <span className="text-xs font-extrabold text-stone-800">{username}</span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-red-600 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              title="Keluar (Logout)"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
