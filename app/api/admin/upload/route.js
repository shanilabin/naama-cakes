import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

// מפה סוג-תוכן -> סיומת. הקובץ נשלח כ-body בינארי גולמי (לא multipart),
// כי multipart/form-data מפיל את שרת הפיתוח של Next 16.
const EXT = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};

export async function POST(req) {
  const deny = await requireAdmin();
  if (deny) return deny;

  const type = (req.headers.get("content-type") || "").split(";")[0].trim();
  const ext = EXT[type];
  if (!ext) {
    return Response.json({ error: "יש להעלות תמונה (JPG/PNG/WEBP)" }, { status: 400 });
  }

  const params = new URL(req.url).searchParams;
  const kind = params.get("kind") || "gallery"; // "gallery" | "bare"
  const categoryId = params.get("categoryId");
  const size = params.get("size") || "";

  const buf = Buffer.from(await req.arrayBuffer());
  if (!buf.length) {
    return Response.json({ error: "לא נבחר קובץ" }, { status: 400 });
  }

  const fname = `${Date.now()}-${Math.round(Math.random() * 1e6)}.${ext}`;
  let url;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    // פרודקשן: אחסון בענן (Vercel Blob)
    const { put } = await import("@vercel/blob");
    const blob = await put(fname, buf, { access: "public", contentType: type });
    url = blob.url;
  } else {
    // מקומי: נשמר לתיקיית uploads ומוגש דרך /api/media
    const dir = path.join(process.cwd(), "uploads");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, fname), buf);
    url = `/api/media/${fname}`;
  }

  if (kind === "bare") {
    return Response.json({ url }); // לוגו / שער / גלריית סדנה
  }

  const photo = await prisma.photo.create({
    data: {
      url,
      title: "",
      size: ["big", "wide", "tall", ""].includes(size) ? size : "",
      categoryId: categoryId ? Number(categoryId) : null,
    },
  });
  return Response.json(photo);
}
