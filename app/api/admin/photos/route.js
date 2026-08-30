import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const deny = await requireAdmin();
  if (deny) return deny;
  const photos = await prisma.photo.findMany({
    orderBy: [{ sort: "asc" }, { createdAt: "desc" }],
    include: { category: true },
  });
  return Response.json(photos);
}
