"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { User, Lock, ArrowRight, Key, Zap, PieChart, Receipt, Sparkles } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [regUsername, setRegUsername] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ type: "error", text: data.error || "Login gagal." });
      } else {
        router.push("/");
        router.refresh();
      }
    } catch {
      setMsg({ type: "error", text: "Gagal menghubungi server." });
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: regUsername, email: regEmail, password: regPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ type: "error", text: data.error || "Registrasi gagal." });
      } else {
        setMsg({ type: "success", text: data.message });
        setTab("login");
        setUsername(regUsername);
      }
    } catch {
      setMsg({ type: "error", text: "Gagal menghubungi server." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F5F2] text-stone-800 flex">
      {/* Left Hero Showcase (2:1 ratio) */}
      <div className="hidden lg:flex lg:w-2/3 relative bg-stone-900 overflow-hidden flex-col justify-between p-12 xl:p-16 text-white">
        <img
          src="/image/logo/kantin2.webp"
          alt="Kantin 225"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-stone-950/90 via-red-950/75 to-stone-900/90" />

        <div className="relative z-10 flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 p-2 flex items-center justify-center">
            <img src="/image/K3PUTIH.png" alt="Kantin 225" className="w-full h-full object-contain" />
          </div>
          <div>
            <span className="font-extrabold text-xl tracking-tight block leading-none">Kantin 225</span>
            <span className="text-xs text-stone-300 font-medium">Modern F&amp;B POS System</span>
          </div>
        </div>

        <div className="relative z-10 space-y-6 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-amber-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sistem Kasir &amp; Manajemen Kantin</span>
          </div>
          <h1 className="text-4xl xl:text-5xl font-extrabold leading-tight tracking-tight">
            Kelola Pesanan &amp; Omzet Kantin Lebih Cepat.
          </h1>
          <p className="text-stone-300 text-base leading-relaxed">
            Dirancang dengan tampilan modern berstandar internasional yang tetap sangat mudah dibaca dan dioperasikan oleh siapa saja.
          </p>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
              <Zap className="w-5 h-5 text-amber-400 mb-2" />
              <div className="font-bold text-sm">Kasir Cepat</div>
              <div className="text-xs text-stone-300 mt-0.5">1-klik hitung kembalian</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
              <PieChart className="w-5 h-5 text-emerald-400 mb-2" />
              <div className="font-bold text-sm">Rekap Otomatis</div>
              <div className="text-xs text-stone-300 mt-0.5">Laporan &amp; Excel siap</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
              <Receipt className="w-5 h-5 text-red-400 mb-2" />
              <div className="font-bold text-sm">Struk Instan</div>
              <div className="text-xs text-stone-300 mt-0.5">Cetak langsung &amp; PDF</div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-stone-400">
          &copy; {new Date().getFullYear()} Kantin 225 &bull; Jl. Tegal Arum No.225, Sleman, Yogyakarta
        </div>
      </div>

      {/* Right Auth Panel (1/3 width) */}
      <div className="w-full lg:w-1/3 flex items-center justify-center p-6 sm:p-8">
        <div className="w-full max-w-md bg-white rounded-3xl border border-stone-200/80 shadow-[0_12px_40px_-12px_rgba(28,25,23,0.12)] p-8 space-y-6">
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <div className="lg:hidden w-16 h-16 rounded-2xl bg-red-50 p-2.5 mb-3 flex items-center justify-center">
              <img src="/image/K3MERAH.png" alt="Kantin 225" className="w-full h-full object-contain" />
            </div>
            <h2 className="text-2xl font-extrabold text-stone-900 tracking-tight">Selamat Datang</h2>
            <p className="text-sm text-stone-500 mt-1">Masuk ke akun kasir Kantin 225 untuk mulai bertransaksi.</p>
          </div>

          <div className="grid grid-cols-2 p-1 bg-stone-100 rounded-2xl">
            <button
              type="button"
              onClick={() => {
                setTab("login");
                setMsg(null);
              }}
              className={`py-2.5 rounded-xl text-sm font-bold ${
                tab === "login" ? "bg-white text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-800"
              }`}
            >
              Masuk (Login)
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("register");
                setMsg(null);
              }}
              className={`py-2.5 rounded-xl text-sm font-bold ${
                tab === "register" ? "bg-white text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-800"
              }`}
            >
              Daftar Akun
            </button>
          </div>

          {msg && (
            <div
              className={`p-3.5 rounded-xl text-sm font-semibold ${
                msg.type === "error"
                  ? "bg-red-50 text-red-700 border border-red-200"
                  : "bg-emerald-50 text-emerald-700 border border-emerald-200"
              }`}
            >
              {msg.text}
            </div>
          )}

          {tab === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1.5">Username</label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-4 top-3.5 text-stone-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="w-full pl-11 pr-4 py-3 text-base border border-stone-300 rounded-xl bg-stone-50 focus:bg-white focus:ring-2 focus:ring-red-600 focus:outline-none"
                    placeholder="Masukkan username"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-4 top-3.5 text-stone-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full pl-11 pr-4 py-3 text-base border border-stone-300 rounded-xl bg-stone-50 focus:bg-white focus:ring-2 focus:ring-red-600 focus:outline-none"
                    placeholder="Masukkan password"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-base font-extrabold rounded-xl shadow-md shadow-red-600/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{loading ? "Memproses..." : "Masuk ke Kasir"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="mt-4 p-4 bg-amber-50/80 border border-amber-200 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5" /> Akun Demo Portfolio
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setUsername("kasir");
                      setPassword("kasir123");
                    }}
                    className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm cursor-pointer"
                  >
                    Isi Otomatis
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="bg-white px-3 py-2 rounded-xl border border-amber-200/80">
                    <span className="text-stone-400 block text-[11px]">Username</span>
                    <code className="font-extrabold text-stone-900 text-sm select-all">kasir</code>
                  </div>
                  <div className="bg-white px-3 py-2 rounded-xl border border-amber-200/80">
                    <span className="text-stone-400 block text-[11px]">Password</span>
                    <code className="font-extrabold text-stone-900 text-sm select-all">kasir123</code>
                  </div>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1.5">Username</label>
                <input
                  type="text"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  required
                  className="w-full px-4 py-3 text-base border border-stone-300 rounded-xl bg-stone-50 focus:bg-white focus:ring-2 focus:ring-red-600 focus:outline-none"
                  placeholder="Buat username"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1.5">Email</label>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3 text-base border border-stone-300 rounded-xl bg-stone-50 focus:bg-white focus:ring-2 focus:ring-red-600 focus:outline-none"
                  placeholder="email@contoh.com"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1.5">Password</label>
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full px-4 py-3 text-base border border-stone-300 rounded-xl bg-stone-50 focus:bg-white focus:ring-2 focus:ring-red-600 focus:outline-none"
                  placeholder="Minimal 6 karakter"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-stone-900 hover:bg-stone-800 disabled:opacity-60 text-white text-base font-extrabold rounded-xl shadow-md cursor-pointer"
              >
                {loading ? "Mendaftar..." : "Buat Akun Baru"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
