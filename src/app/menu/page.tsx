"use client";

import React, { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import type { MenuItemRow } from "@/lib/db";
import { fileToWebpDataUri } from "@/lib/imageWebp";
import { Plus, Pencil, Trash2, Search } from "lucide-react";

const formatRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

export default function MenuPage() {
  const [items, setItems] = useState<MenuItemRow[]>([]);
  const [cat, setCat] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MenuItemRow | null>(null);
  const [formCat, setFormCat] = useState("Makanan");
  const [formName, setFormName] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formImg, setFormImg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function loadMenus() {
    const res = await fetch("/api/menu");
    if (res.ok) {
      const data = await res.json();
      setItems(data.items || []);
    }
  }

  useEffect(() => {
    loadMenus();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((m) => (cat === "all" || m.category === cat) && (!q || m.name.toLowerCase().includes(q)));
  }, [items, cat, search]);

  const perPage = 5;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  function openAdd() {
    setEditing(null);
    setFormCat("Makanan");
    setFormName("");
    setFormPrice("");
    setFormDesc("");
    setFormImg(null);
    setModalOpen(true);
  }

  function openEdit(item: MenuItemRow) {
    setEditing(item);
    setFormCat(item.category);
    setFormName(item.name);
    setFormPrice(String(item.price));
    setFormDesc(item.description || "");
    setFormImg(null);
    setModalOpen(true);
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFormImg(await fileToWebpDataUri(f, 800, 0.82));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing ? `/api/menu/${editing.id}` : "/api/menu";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: formCat,
          name: formName,
          price: Number(formPrice),
          description: formDesc,
          img: formImg,
        }),
      });
      if (res.ok) {
        setModalOpen(false);
        await loadMenus();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: MenuItemRow) {
    if (!confirm(`Hapus menu "${item.name}"?`)) return;
    await fetch(`/api/menu/${item.id}`, { method: "DELETE" });
    await loadMenus();
  }

  return (
    <AppShell username="kasir">
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">Kelola Menu Kantin</h1>
            <p className="text-sm text-stone-500 mt-0.5">Upload gambar otomatis dikonversi ke WebP ringan.</p>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="px-6 py-3.5 bg-red-600 hover:bg-red-700 text-white text-base font-extrabold rounded-2xl shadow-md inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span>Tambah Menu Baru</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {["all", "Makanan", "Minuman", "Topping", "Jajanan"].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCat(c);
                  setPage(1);
                }}
                className={`px-4 py-2.5 rounded-2xl font-bold text-sm cursor-pointer ${
                  cat === c ? "bg-stone-900 text-white" : "bg-white border border-stone-200 text-stone-700"
                }`}
              >
                {c === "all" ? "Semua" : c}
              </button>
            ))}
          </div>
          <div className="relative sm:w-72">
            <Search className="w-4 h-4 absolute left-4 top-3.5 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama menu..."
              className="w-full pl-11 pr-4 py-2.5 text-sm border border-stone-200 rounded-2xl bg-white"
            />
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 text-xs uppercase">
                <th className="p-4 font-bold">Foto</th>
                <th className="p-4 font-bold">Kategori</th>
                <th className="p-4 font-bold">Nama Menu</th>
                <th className="p-4 font-bold">Harga</th>
                <th className="p-4 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {paged.map((item) => (
                <tr key={item.id} className="hover:bg-stone-50/80">
                  <td className="p-4">
                    {item.img ? (
                      <img
                        src={item.img}
                        alt={item.name}
                        loading="lazy"
                        className="w-16 h-16 object-cover rounded-2xl border border-stone-200"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-stone-100" />
                    )}
                  </td>
                  <td className="p-4">
                    <span className="px-3 py-1 text-xs font-bold rounded-full bg-red-50 text-red-700">
                      {item.category}
                    </span>
                  </td>
                  <td className="p-4 font-extrabold text-base text-stone-900">{item.name}</td>
                  <td className="p-4 text-red-600 font-extrabold text-base tabular-nums">
                    {formatRp(item.price)}
                  </td>
                  <td className="p-4 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="bg-white rounded-2xl border border-stone-200/80 px-5 py-4 flex items-center justify-between">
            <span className="text-sm text-stone-500">
              Hal <strong>{safePage}</strong> / {totalPages} ({filtered.length} menu)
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

        {modalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6">
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-stone-200">
                <h2 className="text-xl font-extrabold">{editing ? "Edit Menu" : "Tambah Menu Baru"}</h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="w-9 h-9 rounded-xl bg-stone-100 font-bold"
                >
                  &times;
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold mb-1">Kategori</label>
                  <select
                    value={formCat}
                    onChange={(e) => setFormCat(e.target.value)}
                    className="w-full px-4 py-3 border border-stone-300 rounded-2xl bg-stone-50"
                  >
                    <option value="Makanan">Makanan</option>
                    <option value="Minuman">Minuman</option>
                    <option value="Topping">Topping</option>
                    <option value="Jajanan">Jajanan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold mb-1">Nama Menu</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-4 py-3 border border-stone-300 rounded-2xl bg-stone-50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-1">Harga (Rp)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    step={500}
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full px-4 py-3 border border-stone-300 rounded-2xl bg-stone-50 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-1">Deskripsi</label>
                  <textarea
                    rows={2}
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    className="w-full px-4 py-3 border border-stone-300 rounded-2xl bg-stone-50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-1">
                    {editing ? "Ganti Foto (Opsional)" : "Foto Menu"}
                  </label>
                  <input type="file" accept="image/*" onChange={handleFileChange} className="w-full text-sm" />
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-extrabold rounded-2xl cursor-pointer"
                >
                  {saving ? "Menyimpan..." : "Simpan"}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
