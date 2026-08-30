import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const deny = await requireAdmin();
  if (deny) return deny;
  const items = await prisma.workshop.findMany({ orderBy: { sort: "asc" } });
  return Response.json(items);
}

function slugify(s) {
  return (
    String(s || "")
      .trim()
      .toLowerCase()
      .replace(/[^\w֐-׿]+/g, "-")
      .replace(/^-+|-+$/g, "") || "workshop-" + Date.now()
  );
}

export async function POST(req) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const b = await req.json();
  const item = await prisma.workshop.create({
    data: {
      slug: b.slug ? slugify(b.slug) : slugify(b.name) + "-" + Date.now().toString().slice(-4),
      name: b.name || "סדנה חדשה",
      icon: b.icon || "🎂",
      cover: b.cover || "",
      lessons: b.lessons || "",
      level: b.level || "",
      price: b.price || "",
      short: b.short || "",
      intro: b.intro || "",
      learn: JSON.stringify(b.learn || []),
      includes: JSON.stringify(b.includes || []),
      gallery: JSON.stringify(b.gallery || []),
      published: b.published !== false,
      sort: b.sort ?? 99,
    },
  });
  return Response.json(item);
}
