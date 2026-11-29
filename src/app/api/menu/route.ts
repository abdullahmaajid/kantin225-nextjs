import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sql = getSql();
  const items = await sql`
    SELECT id::int AS id, category, name, price::float8 AS price, img, description
    FROM menu_items
    ORDER BY id DESC
  `;
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { category, name, price, description, img } = await req.json();
  if (!category || !name || price === undefined) {
    return NextResponse.json({ error: "Kategori, nama, dan harga wajib diisi." }, { status: 422 });
  }

  const sql = getSql();
  const rows = await sql`
    INSERT INTO menu_items (category, name, price, description, img, created_at, updated_at)
    VALUES (${category}, ${name}, ${Number(price)}, ${description || ""}, ${img || null}, NOW(), NOW())
    RETURNING id, category, name, price::float8 AS price, img, description
  `;
  return NextResponse.json({ item: rows[0] }, { status: 201 });
}
