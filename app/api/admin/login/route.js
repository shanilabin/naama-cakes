import { signToken, setAuthCookie } from "@/lib/auth";

export async function POST(req) {
  const { password } = await req.json().catch(() => ({}));
  const expected = process.env.ADMIN_PASSWORD || "naama2026";
  if (!password || password !== expected) {
    return Response.json({ error: "סיסמה שגויה" }, { status: 401 });
  }
  await setAuthCookie(signToken());
  return Response.json({ ok: true });
}
