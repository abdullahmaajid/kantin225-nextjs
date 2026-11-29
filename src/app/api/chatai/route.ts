import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { prompt } = await req.json();
  if (!prompt || typeof prompt !== "string") {
    return NextResponse.json({ error: "Pertanyaan wajib diisi." }, { status: 422 });
  }

  const sql = getSql();
  const today = new Date().toISOString().slice(0, 10);

  const [agg] = await sql`
    SELECT COALESCE(SUM(CASE WHEN date = ${today}::date THEN total_price ELSE 0 END), 0)::float8 AS today_rev,
           COALESCE(SUM(CASE WHEN date = ${today}::date THEN 1 ELSE 0 END), 0)::int AS today_cnt,
           COALESCE(SUM(total_price), 0)::float8 AS total_rev,
           COUNT(*)::int AS total_cnt
    FROM orders
  `;
  const [menuAgg] = await sql`SELECT COUNT(*)::int AS cnt FROM menu_items`;
  const topMenus = await sql`
    SELECT item_name, SUM(quantity)::int AS total_qty
    FROM order_items
    GROUP BY item_name
    ORDER BY total_qty DESC
    LIMIT 5
  `;

  const todayRev = Number(agg?.today_rev ?? 0);
  const todayCnt = Number(agg?.today_cnt ?? 0);
  const totalRev = Number(agg?.total_rev ?? 0);
  const totalCnt = Number(agg?.total_cnt ?? 0);
  const menuCount = Number(menuAgg?.cnt ?? 0);
  const topMenuText = topMenus.map((m) => `${m.item_name} (${m.total_qty} porsi)`).join(", ");

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (apiKey) {
    try {
      const model = process.env.OPENROUTER_MODEL || "google/gemini-2.0-flash-001";
      const aiRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          "X-Title": "Kantin 225",
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: "system",
              content: `Anda adalah asisten AI untuk Kantin 225. Jawab singkat dan ramah dalam bahasa Indonesia. Data saat ini: Omzet hari ini Rp ${todayRev.toLocaleString("id-ID")} (${todayCnt} pesanan). Total omzet Rp ${totalRev.toLocaleString("id-ID")} (${totalCnt} pesanan). Jumlah menu: ${menuCount}. Menu terlaris: ${topMenuText}.`,
            },
            { role: "user", content: prompt },
          ],
        }),
      });
      if (aiRes.ok) {
        const data = await aiRes.json();
        const reply = data?.choices?.[0]?.message?.content;
        if (reply) return NextResponse.json({ reply });
      }
    } catch {
      // Fallback below
    }
  }

  const q = prompt.toLowerCase();
  let reply: string;
  if (q.includes("laris") || q.includes("favorit") || q.includes("populer")) {
    reply =
      "Berikut 5 menu paling laris di Kantin 225:\n\n" +
      topMenus.map((m, i) => `${i + 1}. ${m.item_name} — ${m.total_qty} porsi terjual`).join("\n");
  } else if (q.includes("hari ini") || q.includes("omzet") || q.includes("pendapatan")) {
    reply = `Ringkasan pendapatan Kantin 225:\n• Omzet hari ini: Rp ${todayRev.toLocaleString("id-ID")} (${todayCnt} pesanan)\n• Total omzet tercatat: Rp ${totalRev.toLocaleString("id-ID")} (${totalCnt} pesanan)`;
  } else if (q.includes("menu")) {
    reply = `Saat ini Kantin 225 memiliki ${menuCount} menu aktif (Makanan, Minuman, Topping, Jajanan).`;
  } else {
    reply = `Ringkasan cepat Kantin 225:\n• Omzet hari ini: Rp ${todayRev.toLocaleString("id-ID")} (${todayCnt} pesanan)\n• Total transaksi: ${totalCnt} pesanan (Rp ${totalRev.toLocaleString("id-ID")})\n• Menu terlaris: ${topMenus[0]?.item_name ?? "-"}`;
  }

  return NextResponse.json({ reply });
}
