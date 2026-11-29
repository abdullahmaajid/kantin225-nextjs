import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const { category, name, price, description, img } = await req.json();
  const sql = getSql();

  const rows = img
    ? await sql`
        UPDATE menu_items
        SET category = ${category}, name = ${name}, price = ${Number(price)}, description = ${description || ""}, img = ${img}, updated_at = NOW()
        WHERE id = ${Number(id)}
        RETURNING id, category, name, price::float8 AS price, img, description
      `
    : await sql`
        UPDATE menu_items
        SET category = ${category}, name = ${name}, price = ${Number(price)}, description = ${description || ""}, updated_at = NOW()
        WHERE id = ${Number(id)}
        RETURNING id, category, name, price::float8 AS price, img, description
      `;

  if (rows.length === 0) {
    return NextResponse.json({ error: "Menu tidak ditemukan." }, { status: 404 });
  }
  return NextResponse.json({ item: rows[0] });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const sql = getSql();
  await sql`DELETE FROM menu_items WHERE id = ${Number(id)}`;
  return NextResponse.json({ ok: true });
}
