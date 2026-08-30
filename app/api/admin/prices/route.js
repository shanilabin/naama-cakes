import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const deny = await requireAdmin();
  if (deny) return deny;
  return Response.json(await prisma.price.findMany({ orderBy: { sort: "asc" } }));
}

export async function POST(req) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const b = await req.json();
  const item = await prisma.price.create({
    data: {
      emoji: b.emoji || "🎂",
      name: b.name || "פריט חדש",
      descr: b.descr || "",
      price: b.price || "",
      unit: b.unit || "₪",
      badge: b.badge || "",
      sort: b.sort ?? 99,
    },
  });
  return Response.json(item);
}
