import { prisma } from "@/lib/prisma";

// POST — הוספת/הורדת לייק. body: { delta: 1 | -1 }
export async function POST(req, { params }) {
  try {
    const { id } = await params;
    const { delta } = await req.json().catch(() => ({ delta: 1 }));
    const tip = await prisma.tip.update({
      where: { id: Number(id) },
      data: { likes: { increment: delta === -1 ? -1 : 1 } },
    });
    return Response.json({ likes: Math.max(0, tip.likes) });
  } catch (e) {
    return Response.json({ error: "אירעה שגיאה" }, { status: 500 });
  }
}
