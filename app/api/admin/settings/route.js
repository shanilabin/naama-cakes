import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const deny = await requireAdmin();
  if (deny) return deny;
  const rows = await prisma.setting.findMany();
  const obj = {};
  rows.forEach((r) => (obj[r.key] = r.value));
  return Response.json(obj);
}

export async function PUT(req) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const b = await req.json();
  for (const [key, value] of Object.entries(b)) {
    await prisma.setting.upsert({
      where: { key },
      update: { value: String(value) },
      create: { key, value: String(value) },
    });
  }
  return Response.json({ ok: true });
}
