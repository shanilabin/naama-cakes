import { prisma } from "@/lib/prisma";
import { sendMail, wrapEmail } from "@/lib/mailer";

export async function POST(req) {
  try {
    const { name, email } = await req.json();
    const clean = String(email || "").trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean)) {
      return Response.json({ error: "כתובת אימייל לא תקינה" }, { status: 400 });
    }
    await prisma.subscriber.upsert({
      where: { email: clean },
      update: { name: name ? String(name).slice(0, 100) : undefined },
      create: { email: clean, name: String(name || "").slice(0, 100) },
    });

    // מייל "תודה שהצטרפת"
    sendMail({
      to: clean,
      subject: "תודה שהצטרפת לקבוצת הטיפים של נעמה יוניק 🎂",
      html: wrapEmail(
        `שלום ${name || ""} 🌸<br><br>
         <b>תודה שהצטרפת לקבוצת הטיפים והמבצעים של נעמה יוניק!</b><br><br>
         מעכשיו תקבלי מדי פעם טיפים מתוקים מהמטבח, השראה ומבצעים מיוחדים —
         ישירות למייל.<br><br>
         באהבה,<br>נעמה 💗`
      ),
    }).catch(() => {});

    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: "אירעה שגיאה" }, { status: 500 });
  }
}
