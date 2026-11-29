import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const startDate = searchParams.get("start_date") || "2024-01-01";
  const endDate = searchParams.get("end_date") || new Date().toISOString().slice(0, 10);
  const sql = getSql();

  const [kpiRow] = await sql`
    SELECT COALESCE(SUM(total_price), 0)::float8 AS total_revenue,
           COUNT(*)::int AS total_orders,
           COUNT(DISTINCT customer_name)::int AS total_customers
    FROM orders
    WHERE date BETWEEN ${startDate}::date AND ${endDate}::date
  `;

  const [uniqueMenuRow] = await sql`
    SELECT COUNT(DISTINCT oi.item_name)::int AS total_unique_menu
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id
    WHERE o.date BETWEEN ${startDate}::date AND ${endDate}::date
  `;

  const customerPayments = await sql`
    SELECT customer_name, COUNT(*)::int AS total_orders, SUM(total_price)::float8 AS total_harga
    FROM orders
    WHERE date BETWEEN ${startDate}::date AND ${endDate}::date
    GROUP BY customer_name
    ORDER BY total_harga DESC
    LIMIT 8
  `;

  const bestSellingMenu = await sql`
    SELECT oi.item_name, SUM(oi.quantity)::int AS total_quantity_ordered
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id
    WHERE o.date BETWEEN ${startDate}::date AND ${endDate}::date
    GROUP BY oi.item_name
    ORDER BY total_quantity_ordered DESC
    LIMIT 8
  `;

  const dailyRevenue = await sql`
    SELECT TO_CHAR(date, 'YYYY-MM-DD') AS order_date, SUM(total_price)::float8 AS total_revenue
    FROM orders
    WHERE date BETWEEN ${startDate}::date AND ${endDate}::date
    GROUP BY TO_CHAR(date, 'YYYY-MM-DD')
    ORDER BY order_date
  `;

  const monthlyRevenue = await sql`
    SELECT TO_CHAR(date, 'YYYY-MM') AS order_month, SUM(total_price)::float8 AS total_revenue
    FROM orders
    WHERE date BETWEEN ${startDate}::date AND ${endDate}::date
    GROUP BY TO_CHAR(date, 'YYYY-MM')
    ORDER BY order_month
  `;

  const annualRevenue = await sql`
    SELECT EXTRACT(YEAR FROM date)::int AS order_year, SUM(total_price)::float8 AS total_revenue
    FROM orders
    WHERE date BETWEEN ${startDate}::date AND ${endDate}::date
    GROUP BY EXTRACT(YEAR FROM date)::int
    ORDER BY order_year
  `;

  return NextResponse.json({
    startDate,
    endDate,
    totalRevenue: kpiRow?.total_revenue ?? 0,
    totalOrders: kpiRow?.total_orders ?? 0,
    totalCustomers: kpiRow?.total_customers ?? 0,
    totalUniqueMenu: uniqueMenuRow?.total_unique_menu ?? 0,
    customerPayments,
    bestSellingMenu,
    dailyRevenue,
    monthlyRevenue,
    annualRevenue,
  });
}
