import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { sendMail, wrapEmail, getTransporter } from "@/lib/mailer";

// שליחת מייל לכל רשימת התפוצה
export async function POST(req) {
  const deny = await requireAdmin();
  if (deny) return deny;

  const { subject, body } = await req.json();
  if (!subject || !body) {
    return Response.json({ error: "נא למלא נושא ותוכן" }, { status: 400 });
  }
  if (!getTransporter()) {
    return Response.json(
      { error: "המייל לא מוגדר עדיין. יש להזין פרטי SMTP בקובץ .env" },
      { status: 400 }
    );
  }

  const subs = await prisma.subscriber.findMany();
  if (subs.length === 0) {
    return Response.json({ error: "אין נמענים ברשימת התפוצה" }, { status: 400 });
  }

  const html = wrapEmail(String(body).replace(/\n/g, "<br>"));
  let sent = 0,
    failed = 0;
  // שליחה אחד-אחד (שומר על פרטיות — כל אחד מקבל מייל נפרד)
  for (const s of subs) {
    try {
      await sendMail({ to: s.email, subject, html });
      sent++;
    } catch {
      failed++;
    }
  }
  return Response.json({ ok: true, sent, failed, total: subs.length });
}
