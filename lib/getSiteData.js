import { prisma } from "@/lib/prisma";

// טוען את כל התוכן הציבורי לעמוד הראשי
export async function getSiteData() {
  const [settingsRows, categories, prices, workshops, tips, bannerRows] = await Promise.all([
    prisma.setting.findMany(),
    prisma.category.findMany({
      orderBy: { sort: "asc" },
      include: { photos: { orderBy: [{ sort: "asc" }, { createdAt: "desc" }] } },
    }),
    prisma.price.findMany({ orderBy: { sort: "asc" } }),
    prisma.workshop.findMany({ where: { published: true }, orderBy: { sort: "asc" } }),
    prisma.tip.findMany({ orderBy: { sort: "asc" } }),
    prisma.banner.findMany({
      where: { active: true },
      orderBy: { sort: "asc" },
      include: { workshop: { select: { slug: true, published: true } } },
    }),
  ]);

  const settings = {};
  settingsRows.forEach((r) => (settings[r.key] = r.value));

  // פרסומות פעילות עם תמונה — עם קישור לסדנה (אם הסדנה מפורסמת)
  const banners = bannerRows
    .filter((b) => b.image)
    .map((b) => ({
      id: b.id,
      image: b.image,
      title: b.title,
      buttonText: b.buttonText,
      href: b.workshop && b.workshop.published ? `/workshops/${b.workshop.slug}` : null,
    }));

  // שיטוח כל התמונות לגלריה אחת עם שם קטגוריה
  const photos = [];
  categories.forEach((c) =>
    c.photos.forEach((p) =>
      photos.push({ ...p, categoryName: c.name, categorySlug: c.slug })
    )
  );

  return {
    settings,
    categories: categories.map(({ photos, ...c }) => c),
    photos,
    prices,
    workshops,
    tips,
    banners,
  };
}

export async function getWorkshop(slug) {
  const w = await prisma.workshop.findUnique({ where: { slug } });
  if (!w) return null;
  const settingsRows = await prisma.setting.findMany();
  const settings = {};
  settingsRows.forEach((r) => (settings[r.key] = r.value));
  return {
    ...w,
    learn: safeArr(w.learn),
    includes: safeArr(w.includes),
    gallery: safeArr(w.gallery),
    settings,
  };
}

function safeArr(s) {
  try {
    const a = JSON.parse(s || "[]");
    return Array.isArray(a) ? a : [];
  } catch {
    return [];
  }
}
