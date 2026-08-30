import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function DELETE(req, { params }) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const { id } = await params;
  await prisma.subscriber.delete({ where: { id: Number(id) } });
  return Response.json({ ok: true });
}
