import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const deny = await requireAdmin();
  if (deny) return deny;
  return Response.json(await prisma.tip.findMany({ orderBy: { sort: "asc" } }));
}

export async function POST(req) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const b = await req.json();
  const item = await prisma.tip.create({
    data: { title: b.title || "טיפ חדש", body: b.body || "", sort: b.sort ?? 99 },
  });
  return Response.json(item);
}
