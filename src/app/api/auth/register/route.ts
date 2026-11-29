import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSql } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { username, email, password } = await req.json();
    if (!username || !email || !password || String(password).length < 6) {
      return NextResponse.json({ error: "Lengkapi data (password minimal 6 karakter)." }, { status: 422 });
    }

    const sql = getSql();
    const existing = await sql`
      SELECT id FROM users WHERE username = ${String(username).trim()} OR email = ${String(email).trim()} LIMIT 1
    `;
    if (existing.length > 0) {
      return NextResponse.json({ error: "Username atau email sudah terdaftar." }, { status: 422 });
    }

    const hashed = await bcrypt.hash(String(password), 10);
    await sql`
      INSERT INTO users (username, name, email, password, created_at, updated_at)
      VALUES (${String(username).trim()}, ${String(username).trim()}, ${String(email).trim()}, ${hashed}, NOW(), NOW())
    `;

    return NextResponse.json({ ok: true, message: "Registrasi berhasil! Silakan login." });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Gagal mendaftarkan akun." }, { status: 500 });
  }
}
