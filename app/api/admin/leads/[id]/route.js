import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(req, { params }) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const { id } = await params;
  const b = await req.json();
  return Response.json(
    await prisma.lead.update({ where: { id: Number(id) }, data: { handled: !!b.handled } })
  );
}

export async function DELETE(req, { params }) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const { id } = await params;
  await prisma.lead.delete({ where: { id: Number(id) } });
  return Response.json({ ok: true });
}
