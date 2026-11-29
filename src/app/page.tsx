import ProtectedPage from "@/components/ProtectedPage";
import PosClient from "@/components/PosClient";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function PosPage() {
  const sql = getSql();
  const menuItems = await sql`
    SELECT id, category, name, price::float8 AS price, img, description
    FROM menu_items
    ORDER BY id DESC
  `;

  return (
    <ProtectedPage>
      <PosClient initialMenus={menuItems as never[]} />
    </ProtectedPage>
  );
}
