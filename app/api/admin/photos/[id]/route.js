import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { unlink } from "fs/promises";
import path from "path";

export async function PUT(req, { params }) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const { id } = await params;
  const b = await req.json();
  const data = {};
  for (const k of ["title", "size"]) if (b[k] !== undefined) data[k] = b[k];
  if (b.categoryId !== undefined) data.categoryId = b.categoryId ? Number(b.categoryId) : null;
  if (b.sort !== undefined) data.sort = Number(b.sort);
  return Response.json(await prisma.photo.update({ where: { id: Number(id) }, data }));
}

export async function DELETE(req, { params }) {
  const deny = await requireAdmin();
  if (deny) return deny;
  const { id } = await params;
  const photo = await prisma.photo.findUnique({ where: { id: Number(id) } });
  if (photo?.url?.startsWith("http")) {
    // ענן (Vercel Blob)
    const { del } = await import("@vercel/blob");
    del(photo.url).catch(() => {});
  } else if (photo?.url?.startsWith("/api/media/")) {
    unlink(path.join(process.cwd(), "uploads", path.basename(photo.url))).catch(() => {});
  } else if (photo?.url?.startsWith("/uploads/")) {
    unlink(path.join(process.cwd(), "public", photo.url)).catch(() => {});
  }
  await prisma.photo.delete({ where: { id: Number(id) } });
  return Response.json({ ok: true });
}
