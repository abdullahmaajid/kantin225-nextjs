"use client";

import React, { useState } from "react";
import AppShell from "@/components/AppShell";
import { Bot, Send } from "lucide-react";

interface Msg {
  role: "user" | "ai";
  text: string;
}

export default function ChatAiPage() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "ai",
      text: "Halo! Saya asisten Kantin 225. Klik salah satu pertanyaan cepat di bawah, atau ketik pertanyaan Anda sendiri.",
    },
  ]);
  const [prompt, setPrompt] = useState("");
  const [sending, setSending] = useState(false);

  async function ask(text: string) {
    const q = text.trim();
    if (!q || sending) return;
    setMessages((m) => [...m, { role: "user", text: q }]);
    setPrompt("");
    setSending(true);
    try {
      const res = await fetch("/api/chatai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: q }),
      });
      const data = await res.json();
      setMessages((m) => [...m, { role: "ai", text: data.reply || data.error || "Terjadi kesalahan." }]);
    } catch {
      setMessages((m) => [...m, { role: "ai", text: "Gagal menghubungi server." }]);
    } finally {
      setSending(false);
    }
  }

  return (
    <AppShell username="kasir">
      <div className="w-full h-[82vh] flex flex-col bg-white rounded-3xl border border-stone-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 bg-stone-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-red-600 flex items-center justify-center">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <div className="font-extrabold text-lg">Asisten Pintar Kantin 225</div>
              <div className="text-xs text-stone-400">Tanya cepat soal omzet, menu terlaris, atau operasional</div>
            </div>
          </div>
        </div>

        <div className="flex-1 p-5 sm:p-6 space-y-4 overflow-y-auto bg-[#F7F5F2]">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`p-4 rounded-2xl max-w-lg text-sm sm:text-base whitespace-pre-wrap leading-relaxed ${
                  m.role === "user"
                    ? "bg-red-600 text-white"
                    : "bg-white border border-stone-200/80 text-stone-800"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
        </div>

        <div className="px-5 py-3 bg-stone-50 border-t border-stone-200 flex flex-wrap gap-2">
          {["Menu paling laris apa?", "Berapa omzet hari ini?", "Ada berapa menu tersedia?"].map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => ask(q)}
              className="px-4 py-2 rounded-2xl bg-white border border-stone-200 hover:border-red-400 text-xs sm:text-sm font-bold text-stone-700 cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(prompt);
          }}
          className="p-4 border-t border-stone-200 bg-white flex gap-3"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            required
            placeholder="Tulis pertanyaan Anda di sini..."
            className="flex-1 px-4 py-3 text-base border border-stone-200 rounded-2xl bg-stone-50 focus:bg-white focus:ring-2 focus:ring-red-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending}
            className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-extrabold rounded-2xl flex items-center gap-2 cursor-pointer"
          >
            <span>{sending ? "..." : "Kirim"}</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </AppShell>
  );
}
