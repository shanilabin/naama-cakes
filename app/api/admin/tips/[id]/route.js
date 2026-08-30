import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function PUT(req, { params }) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const { id } = await params;
  const b = await req.json();
  const data = {};
  for (const k of ["title", "body"]) if (b[k] !== undefined) data[k] = b[k];
  if (b.sort !== undefined) data.sort = Number(b.sort);
  return Response.json(await prisma.tip.update({ where: { id: Number(id) }, data }));
}

export async function DELETE(req, { params }) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const { id } = await params;
  await prisma.tip.delete({ where: { id: Number(id) } });
  return Response.json({ ok: true });
}
