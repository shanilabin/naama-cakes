import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const deny = await requireAdmin();
  if (deny) return deny;
  return Response.json(await prisma.subscriber.findMany({ orderBy: { createdAt: "desc" } }));
}
