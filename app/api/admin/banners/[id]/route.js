import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function PUT(req, { params }) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const { id } = await params;
  const b = await req.json();
  const data = {};
  for (const k of ["image", "title", "buttonText"]) if (b[k] !== undefined) data[k] = b[k];
  if (b.workshopId !== undefined) data.workshopId = b.workshopId ? Number(b.workshopId) : null;
  if (b.active !== undefined) data.active = !!b.active;
  if (b.sort !== undefined) data.sort = Number(b.sort);
  return Response.json(await prisma.banner.update({ where: { id: Number(id) }, data }));
}

export async function DELETE(req, { params }) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const { id } = await params;
  await prisma.banner.delete({ where: { id: Number(id) } });
  return Response.json({ ok: true });
}
