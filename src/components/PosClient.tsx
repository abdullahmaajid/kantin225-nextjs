"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  Receipt,
  Banknote,
  QrCode,
  CheckCircle2,
  Expand,
  X,
} from "lucide-react";
import type { MenuItemRow } from "@/lib/db";
import { fileToWebpDataUri } from "@/lib/imageWebp";

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

const formatRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

export default function PosClient({ initialMenus }: { initialMenus: MenuItemRow[] }) {
  const router = useRouter();
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [cart, setCart] = useState<Record<number, CartItem>>({});
  const [customerName, setCustomerName] = useState("Umum");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "transfer">("cash");
  const [amountPaid, setAmountPaid] = useState("");
  const [qrisConfirmed, setQrisConfirmed] = useState(false);
  const [qrisModalOpen, setQrisModalOpen] = useState(false);
  const [transferProof, setTransferProof] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [successOrder, setSuccessOrder] = useState<{ id: number; change: number } | null>(null);

  const perPage = 6;

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: initialMenus.length, Makanan: 0, Minuman: 0, Topping: 0, Jajanan: 0 };
    for (const m of initialMenus) {
      map[m.category] = (map[m.category] || 0) + 1;
    }
    return map;
  }, [initialMenus]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialMenus.filter(
      (m) => (category === "all" || m.category === category) && (!q || m.name.toLowerCase().includes(q))
    );
  }, [initialMenus, category, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  const cartList = Object.values(cart);
  const totalItems = cartList.reduce((s, c) => s + c.quantity, 0);
  const grandTotal = cartList.reduce((s, c) => s + c.price * c.quantity, 0);
  const changeDue = Math.max(0, (Number(amountPaid) || 0) - grandTotal);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 1300);
  }

  function addToCart(item: MenuItemRow) {
    setCart((prev) => {
      const existing = prev[item.id];
      return {
        ...prev,
        [item.id]: existing
          ? { ...existing, quantity: existing.quantity + 1 }
          : { id: item.id, name: item.name, price: Number(item.price), quantity: 1 },
      };
    });
    if (paymentMethod === "transfer") setQrisConfirmed(false);
    showToast(`${item.name} ditambahkan`);
  }

  function updateQty(id: number, qty: number) {
    setCart((prev) => {
      const copy = { ...prev };
      if (qty <= 0) delete copy[id];
      else if (copy[id]) copy[id] = { ...copy[id], quantity: qty };
      return copy;
    });
    if (paymentMethod === "transfer") setQrisConfirmed(false);
  }

  async function handleProofUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const webp = await fileToWebpDataUri(file, 1000, 0.82);
    setTransferProof(webp);
  }

  async function handleSubmitOrder(e: React.FormEvent) {
    e.preventDefault();
    if (cartList.length === 0) return;
    if (paymentMethod === "transfer" && !qrisConfirmed) {
      alert("Pastikan pembeli sudah scan QRIS lalu tekan tombol 'Konfirmasi Dana Sudah Masuk'.");
      return;
    }
    const paid = Number(amountPaid);
    if (paid < grandTotal) {
      alert(`Jumlah bayar minimal ${formatRp(grandTotal)}`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          payment_method: paymentMethod,
          amount_paid: paid,
          transfer_proof: transferProof,
          items: cartList,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Gagal menyimpan pesanan.");
      } else {
        setSuccessOrder({ id: data.order.id, change: paid - grandTotal });
        setCart({});
        setAmountPaid("");
        setQrisConfirmed(false);
        setTransferProof(null);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {toast && (
        <div className="fixed top-20 right-6 z-50 bg-stone-900 text-white px-4 py-2.5 rounded-xl shadow-lg text-sm font-bold">
          {toast}
        </div>
      )}

      {/* Left: Menu Catalog (8 cols) */}
      <div className="xl:col-span-8 space-y-5">
        <div className="bg-white rounded-3xl border border-stone-200/80 shadow-[0_2px_12px_-4px_rgba(28,25,23,0.06)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">Kasir &amp; Daftar Menu</h1>
            <p className="text-sm text-stone-500 mt-0.5">Klik tambah untuk memasukkan pesanan secara instan.</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-4 top-3.5 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari menu..."
              className="w-full pl-11 pr-9 py-3 text-base border border-stone-200 rounded-2xl bg-stone-50 focus:bg-white focus:ring-2 focus:ring-red-600 focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                className="absolute right-3.5 top-3.5 text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-2.5">
          {["all", "Makanan", "Minuman", "Topping", "Jajanan"].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setPage(1);
              }}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-sm sm:text-base cursor-pointer ${
                category === cat
                  ? "bg-stone-900 text-white shadow-sm"
                  : "bg-white border border-stone-200/90 text-stone-700 hover:border-red-300 hover:bg-red-50/60"
              }`}
            >
              <span>{cat === "all" ? "Semua" : cat}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs ${
                  category === cat ? "bg-white/20 text-white" : "bg-stone-100 text-stone-600"
                }`}
              >
                {counts[cat] || 0}
              </span>
            </button>
          ))}
        </div>

        {/* Menu Grid (6 per page) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {paged.map((item) => {
            const qty = cart[item.id]?.quantity || 0;
            return (
              <div
                key={item.id}
                className={`bg-white rounded-3xl border ${
                  qty > 0 ? "border-red-500 ring-2 ring-red-100" : "border-stone-200/80"
                } shadow-[0_2px_12px_-4px_rgba(28,25,23,0.06)] overflow-hidden flex flex-col`}
              >
                <div className="relative h-44 bg-stone-100 overflow-hidden">
                  {item.img ? (
                    <img
                      src={item.img}
                      alt={item.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-stone-300 text-sm">
                      Tanpa Foto
                    </div>
                  )}
                  <span className="absolute top-3 left-3 text-xs font-bold px-3 py-1 rounded-full bg-white/95 text-stone-800 shadow-sm">
                    {item.category}
                  </span>
                  {qty > 0 && (
                    <span className="absolute top-3 right-3 text-xs font-extrabold px-3 py-1 rounded-full bg-red-600 text-white shadow-md">
                      {qty}x
                    </span>
                  )}
                </div>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-extrabold text-lg text-stone-900 leading-snug">{item.name}</h3>
                    {item.description && (
                      <p className="text-xs text-stone-500 mt-1.5 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>
                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider font-bold text-stone-400 block">
                        Harga
                      </span>
                      <span className="text-lg font-extrabold text-red-600 tabular-nums">
                        {formatRp(item.price)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(item)}
                      className="px-4 py-3 bg-red-600 hover:bg-red-700 text-white text-sm font-extrabold rounded-2xl shadow-sm shadow-red-600/20 flex items-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Tambah</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {totalPages > 1 && (
          <div className="bg-white rounded-2xl border border-stone-200/80 px-5 py-3.5 flex items-center justify-between gap-3">
            <div className="text-sm text-stone-500">
              Halaman <strong className="text-stone-900">{safePage}</strong> / {totalPages} ({filtered.length} menu)
            </div>
            <div className="flex items-center gap-2">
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

      {/* Right: Order Ticket (4 cols) */}
      <div className="xl:col-span-4 bg-white rounded-3xl border border-stone-200/80 shadow-[0_8px_30px_-8px_rgba(28,25,23,0.1)] p-6 sticky top-20 space-y-5">
        <div className="flex items-center justify-between border-b border-stone-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-stone-900 leading-tight">Pesanan Aktif</h2>
              <p className="text-xs text-stone-400">Update instan tanpa reload</p>
            </div>
          </div>
          {totalItems > 0 && (
            <span className="px-3 py-1 rounded-full bg-red-600 text-white text-xs font-extrabold tabular-nums">
              {totalItems} Item
            </span>
          )}
        </div>

        {totalItems === 0 ? (
          <div className="py-12 text-center space-y-2">
            <p className="text-stone-700 font-bold text-base">Keranjang Masih Kosong</p>
            <p className="text-xs text-stone-400">Tekan tombol + Tambah pada menu di sebelah kiri.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmitOrder} className="space-y-4">
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {cartList.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-2 bg-stone-50 border border-stone-200/70 rounded-2xl p-3"
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm text-stone-900 truncate">{c.name}</div>
                    <div className="text-xs text-stone-500 tabular-nums">
                      {formatRp(c.price)} &times; {c.quantity}
                    </div>
                    <div className="text-xs font-extrabold text-red-600 tabular-nums">
                      {formatRp(c.price * c.quantity)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateQty(c.id, c.quantity - 1)}
                      className="w-9 h-9 rounded-xl bg-white border border-stone-300 hover:bg-stone-100 text-stone-800 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-7 text-center font-extrabold text-base tabular-nums">{c.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(c.id, c.quantity + 1)}
                      className="w-9 h-9 rounded-xl bg-stone-900 hover:bg-stone-800 text-white flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateQty(c.id, 0)}
                      className="w-9 h-9 rounded-xl text-red-500 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-stone-900 text-white rounded-2xl p-4 flex items-center justify-between">
              <div>
                <span className="text-xs uppercase tracking-wider text-stone-400 font-bold block">Total Tagihan</span>
                <span className="text-2xl font-extrabold tabular-nums">{formatRp(grandTotal)}</span>
              </div>
              <Receipt className="w-6 h-6 text-stone-500" />
            </div>

            <div>
              <label className="block text-sm font-bold text-stone-700 mb-1.5">Nama Pelanggan</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                className="w-full px-4 py-3 text-base border border-stone-300 rounded-2xl bg-stone-50 focus:bg-white focus:ring-2 focus:ring-red-600 focus:outline-none"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {["Umum", "Guru", "Siswa"].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setCustomerName(n)}
                    className="px-3 py-1.5 text-xs font-bold rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 cursor-pointer"
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-stone-700 mb-1.5">Metode Pembayaran</label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod("cash");
                    setQrisConfirmed(false);
                  }}
                  className={`py-3 px-3 rounded-2xl border-2 text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer ${
                    paymentMethod === "cash"
                      ? "border-red-600 bg-red-50 text-red-700"
                      : "border-stone-200 bg-white text-stone-700"
                  }`}
                >
                  <Banknote className="w-4 h-4" />
                  <span>Tunai</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod("transfer");
                    setQrisConfirmed(false);
                  }}
                  className={`py-3 px-3 rounded-2xl border-2 text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer ${
                    paymentMethod === "transfer"
                      ? "border-red-600 bg-red-50 text-red-700"
                      : "border-stone-200 bg-white text-stone-700"
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                  <span>QRIS / TF</span>
                </button>
              </div>
            </div>

            {paymentMethod === "transfer" ? (
              <div className="space-y-3 bg-stone-50 border border-stone-200 rounded-2xl p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-stone-700">
                    QRIS Statis Kantin 225
                  </span>
                  <button
                    type="button"
                    onClick={() => setQrisModalOpen(true)}
                    className="px-3 py-1.5 rounded-xl bg-stone-900 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Expand className="w-3.5 h-3.5" />
                    <span>Perbesar</span>
                  </button>
                </div>
                <div className="flex items-center gap-3.5 bg-white p-3 rounded-xl border border-stone-200">
                  <img
                    src="/image/qris-kantin225.svg"
                    alt="QRIS Kantin 225"
                    onClick={() => setQrisModalOpen(true)}
                    className="w-24 h-28 object-contain rounded-lg cursor-pointer shrink-0"
                  />
                  <div className="space-y-1 text-xs text-stone-600">
                    <p className="font-bold text-stone-900 text-sm">1. Pembeli Scan QRIS</p>
                    <p>
                      Total bayar: <strong className="text-red-600">{formatRp(grandTotal)}</strong>
                    </p>
                    <p className="text-[11px] text-stone-400">2. Cek dana masuk lalu konfirmasi.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setQrisConfirmed(true);
                    setAmountPaid(String(grandTotal));
                  }}
                  className={`w-full py-3 rounded-xl border-2 font-extrabold text-sm cursor-pointer ${
                    qrisConfirmed
                      ? "border-emerald-500 bg-emerald-600 text-white"
                      : "border-amber-400 bg-amber-50 text-amber-900"
                  }`}
                >
                  {qrisConfirmed ? "Dana QRIS Sudah Masuk ✓" : "Konfirmasi Dana Sudah Masuk"}
                </button>
                <div>
                  <label className="block text-xs font-bold text-stone-500 mb-1">Bukti Transfer (Opsional)</label>
                  <input type="file" accept="image/*" onChange={handleProofUpload} className="w-full text-xs" />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1.5">Uang Diterima (Rp)</label>
                  <input
                    type="number"
                    min={grandTotal}
                    step={500}
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    required
                    className="w-full px-4 py-3 text-lg font-extrabold tabular-nums border border-stone-300 rounded-2xl bg-stone-50 focus:bg-white focus:ring-2 focus:ring-red-600 focus:outline-none"
                    placeholder="Masukkan nominal"
                  />
                  <div className="grid grid-cols-4 gap-1.5 mt-2">
                    <button
                      type="button"
                      onClick={() => setAmountPaid(String(grandTotal))}
                      className="px-2 py-2 text-xs font-extrabold rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-pointer"
                    >
                      Uang Pas
                    </button>
                    {[20000, 50000, 100000].map((nom) => (
                      <button
                        key={nom}
                        type="button"
                        onClick={() => setAmountPaid(String(nom))}
                        className="px-2 py-2 text-xs font-bold rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 cursor-pointer"
                      >
                        {nom / 1000}rb
                      </button>
                    ))}
                  </div>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between">
                  <span className="text-sm font-bold text-emerald-900">Kembalian</span>
                  <span className="text-xl font-extrabold text-emerald-700 tabular-nums">{formatRp(changeDue)}</span>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || (paymentMethod === "transfer" && !qrisConfirmed)}
              className="w-full py-4 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-base font-extrabold rounded-2xl shadow-lg shadow-red-600/25 flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>{submitting ? "Menyimpan..." : "Proses Pembayaran"}</span>
            </button>
          </form>
        )}
      </div>

      {/* QRIS Modal */}
      {qrisModalOpen && (
        <div
          onClick={() => setQrisModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 text-center space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-lg">Scan QRIS Kantin 225</span>
              <button
                type="button"
                onClick={() => setQrisModalOpen(false)}
                className="w-9 h-9 rounded-xl bg-stone-100 text-stone-700 font-bold"
              >
                &times;
              </button>
            </div>
            <img src="/image/qris-kantin225.svg" alt="QRIS" className="w-full max-w-[280px] mx-auto rounded-2xl" />
            <div className="bg-red-50 border border-red-200 rounded-2xl p-3">
              <span className="text-xs font-bold text-red-700 uppercase block">Total Bayar</span>
              <span className="text-2xl font-extrabold text-red-600 tabular-nums">{formatRp(grandTotal)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Post-checkout Modal */}
      {successOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-stone-900">Pesanan #{successOrder.id} Berhasil!</h3>
            <p className="text-sm text-stone-600">
              Kembalian:{" "}
              <strong className="text-emerald-700 text-base tabular-nums">{formatRp(successOrder.change)}</strong>
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setSuccessOrder(null)}
                className="py-3 rounded-2xl bg-stone-900 text-white font-bold text-sm cursor-pointer"
              >
                Pesanan Baru
              </button>
              <button
                type="button"
                onClick={() => router.push(`/print?order_id=${successOrder.id}`)}
                className="py-3 rounded-2xl bg-red-600 text-white font-bold text-sm cursor-pointer"
              >
                Cetak Struk
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
