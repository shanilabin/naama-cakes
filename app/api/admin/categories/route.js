import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const deny = await requireAdmin();
  if (deny) return deny;
  const cats = await prisma.category.findMany({
    orderBy: { sort: "asc" },
    include: { _count: { select: { photos: true } } },
  });
  return Response.json(cats);
}

function slugify(s) {
  return (
    String(s || "").trim().toLowerCase().replace(/[^\w֐-׿]+/g, "-").replace(/^-+|-+$/g, "") ||
    "cat-" + Date.now()
  );
}

export async function POST(req) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const b = await req.json();
  const item = await prisma.category.create({
    data: {
      slug: slugify(b.slug || b.name),
      name: b.name || "קטגוריה חדשה",
      emoji: b.emoji || "🎂",
      sort: b.sort ?? 99,
    },
  });
  return Response.json(item);
}
