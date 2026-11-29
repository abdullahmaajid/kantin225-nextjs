import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSql } from "@/lib/db";
import { createSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();
    if (!username || !password) {
      return NextResponse.json({ error: "Username dan password wajib diisi." }, { status: 422 });
    }

    const sql = getSql();
    const rows = await sql`
      SELECT id, username, name, password
      FROM users
      WHERE username = ${String(username).trim()}
      LIMIT 1
    `;

    const user = rows[0];
    if (!user) {
      return NextResponse.json({ error: "Username atau password salah." }, { status: 401 });
    }

    // Laravel bcrypt uses $2y$, bcryptjs expects $2a$/$2b$
    const hash = String(user.password).replace(/^\$2y\$/, "$2a$");
    const valid = await bcrypt.compare(String(password), hash);
    if (!valid) {
      return NextResponse.json({ error: "Username atau password salah." }, { status: 401 });
    }

    const token = await createSessionToken({
      id: Number(user.id),
      username: String(user.username),
      name: String(user.name || user.username),
    });

    const res = NextResponse.json({ ok: true, username: user.username });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Terjadi kesalahan server." }, { status: 500 });
  }
}
