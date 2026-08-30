import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const deny = await requireAdmin();
  if (deny) return deny;
  const items = await prisma.banner.findMany({
    orderBy: { sort: "asc" },
    include: { workshop: { select: { id: true, name: true, slug: true } } },
  });
  return Response.json(items);
}

export async function POST(req) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const b = await req.json();
  const item = await prisma.banner.create({
    data: {
      image: b.image || "",
      title: b.title || "",
      buttonText: b.buttonText || "לפרטים",
      workshopId: b.workshopId ? Number(b.workshopId) : null,
      active: b.active !== false,
      sort: b.sort ?? 99,
    },
  });
  return Response.json(item);
}
