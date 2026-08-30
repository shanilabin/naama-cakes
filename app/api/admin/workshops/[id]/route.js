import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function PUT(req, { params }) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const { id } = await params;
  const b = await req.json();
  const data = {};
  for (const k of ["name", "icon", "cover", "lessons", "level", "price", "short", "intro", "slug"]) {
    if (b[k] !== undefined) data[k] = b[k];
  }
  for (const k of ["learn", "includes", "gallery"]) {
    if (b[k] !== undefined) data[k] = JSON.stringify(b[k]);
  }
  if (b.published !== undefined) data.published = !!b.published;
  if (b.sort !== undefined) data.sort = Number(b.sort);

  const item = await prisma.workshop.update({ where: { id: Number(id) }, data });
  return Response.json(item);
}

export async function DELETE(req, { params }) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const { id } = await params;
  await prisma.workshop.delete({ where: { id: Number(id) } });
  return Response.json({ ok: true });
}
