import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";

export async function GET() {
  if (!(await isAdmin())) return Response.json({ authed: false }, { status: 200 });

  const [leads, workshops, tips, subscribers, recentLeads] = await Promise.all([
    prisma.lead.count(),
    prisma.workshop.count(),
    prisma.tip.count(),
    prisma.subscriber.count(),
    prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);

  return Response.json({
    authed: true,
    counts: { leads, workshops, tips, subscribers },
    recentLeads,
  });
}
