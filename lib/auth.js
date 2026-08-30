import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

const SECRET = process.env.JWT_SECRET || "dev-secret";
const COOKIE = "naama_admin";

export function signToken() {
  return jwt.sign({ role: "admin" }, SECRET, { expiresIn: "7d" });
}

export async function setAuthCookie(token) {
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearAuthCookie() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

// מחזיר true אם המשתמש מחובר כמנהל
export async function isAdmin() {
  try {
    const jar = await cookies();
    const token = jar.get(COOKIE)?.value;
    if (!token) return false;
    jwt.verify(token, SECRET);
    return true;
  } catch {
    return false;
  }
}

// עוטף route של ניהול — מחזיר Response 401 אם לא מחובר
export async function requireAdmin() {
  if (!(await isAdmin())) {
    return new Response(JSON.stringify({ error: "לא מורשה" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }
  return null;
}
