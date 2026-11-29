import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const startDate = searchParams.get("start_date");
  const endDate = searchParams.get("end_date");
  const sql = getSql();

  const orders =
    startDate && endDate
      ? await sql`
          SELECT id::int AS id, customer_name, date::text AS date, payment_method,
                 total_price::float8 AS total_price, amount_paid::float8 AS amount_paid,
                 change_due::float8 AS change_due, transfer_proof, created_at
          FROM orders
          WHERE date >= ${startDate}::date AND date <= ${endDate}::date
          ORDER BY created_at DESC, id DESC
        `
      : await sql`
          SELECT id::int AS id, customer_name, date::text AS date, payment_method,
                 total_price::float8 AS total_price, amount_paid::float8 AS amount_paid,
                 change_due::float8 AS change_due, transfer_proof, created_at
          FROM orders
          ORDER BY created_at DESC, id DESC
        `;

  const orderIds = orders.map((o) => Number(o.id));
  const items =
    orderIds.length > 0
      ? await sql`
          SELECT id::int AS id, order_id::int AS order_id, menu_item_id::int AS menu_item_id, item_name, quantity::int AS quantity,
                 price::float8 AS price, total::float8 AS total
          FROM order_items
          WHERE order_id = ANY(${orderIds}::bigint[])
          ORDER BY id ASC
        `
      : [];

  const itemsByOrder = new Map<number, typeof items>();
  for (const it of items) {
    const oid = Number(it.order_id);
    const arr = itemsByOrder.get(oid) ?? [];
    arr.push(it);
    itemsByOrder.set(oid, arr);
  }

  const enriched = orders.map((o) => ({
    ...o,
    items: itemsByOrder.get(Number(o.id)) ?? [],
  }));

  return NextResponse.json({ orders: enriched });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { customer_name, payment_method, amount_paid, transfer_proof, items } = await req.json();
  if (!customer_name || !Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: "Pelanggan dan keranjang tidak boleh kosong." }, { status: 422 });
  }

  const totalPrice = items.reduce(
    (sum: number, i: { price: number; quantity: number }) => sum + Number(i.price) * Number(i.quantity),
    0
  );
  const paid = Number(amount_paid);
  const changeDue = paid - totalPrice;

  if (changeDue < 0) {
    return NextResponse.json({ error: "Jumlah bayar kurang dari total pesanan." }, { status: 422 });
  }

  const sql = getSql();
  const today = new Date().toISOString().slice(0, 10);

  const created = await sql`
    INSERT INTO orders (customer_name, date, payment_method, total_price, amount_paid, change_due, transfer_proof, created_at, updated_at)
    VALUES (${String(customer_name).trim()}, ${today}::date, ${payment_method === "transfer" ? "transfer" : "cash"}, ${totalPrice}, ${paid}, ${changeDue}, ${transfer_proof || null}, NOW(), NOW())
    RETURNING id, customer_name, date::text AS date, payment_method, total_price::float8 AS total_price, amount_paid::float8 AS amount_paid, change_due::float8 AS change_due, created_at
  `;

  const order = created[0];
  const menuIds = items.map((i: { id?: number }) => (i.id ? Number(i.id) : null));
  const names = items.map((i: { name: string }) => String(i.name));
  const qtys = items.map((i: { quantity: number }) => Number(i.quantity));
  const prices = items.map((i: { price: number }) => Number(i.price));
  const totals = items.map((i: { price: number; quantity: number }) => Number(i.price) * Number(i.quantity));

  await sql`
    INSERT INTO order_items (order_id, menu_item_id, item_name, quantity, price, total, created_at, updated_at)
    SELECT ${order.id}, m_id, i_name, qty, prc, tot, NOW(), NOW()
    FROM UNNEST(
      ${menuIds}::bigint[],
      ${names}::text[],
      ${qtys}::int[],
      ${prices}::numeric[],
      ${totals}::numeric[]
    ) AS t(m_id, i_name, qty, prc, tot)
  `;

  return NextResponse.json({ order }, { status: 201 });
}
