import { prisma } from "@/lib/prisma";
import { sendMail, wrapEmail } from "@/lib/mailer";

export async function POST(req) {
  try {
    const { name, phone, email, message } = await req.json();
    if (!name || (!phone && !email)) {
      return Response.json({ error: "נא למלא שם וטלפון או אימייל" }, { status: 400 });
    }
    const lead = await prisma.lead.create({
      data: {
        name: String(name).slice(0, 100),
        phone: String(phone || "").slice(0, 40),
        email: String(email || "").slice(0, 120),
        message: String(message || "").slice(0, 2000),
      },
    });

    // התראה לנעמה (אם SMTP מוגדר)
    const to = process.env.SMTP_USER;
    if (to) {
      sendMail({
        to,
        subject: `פנייה חדשה מהאתר — ${lead.name}`,
        html: wrapEmail(
          `<b>פנייה חדשה מהאתר 🌸</b><br><br>
           <b>שם:</b> ${lead.name}<br>
           <b>טלפון:</b> ${lead.phone || "—"}<br>
           <b>אימייל:</b> ${lead.email || "—"}<br>
           <b>הודעה:</b><br>${lead.message || "—"}`
        ),
      }).catch(() => {});
    }
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: "אירעה שגיאה" }, { status: 500 });
  }
}
