import { requireAdmin } from "@/lib/auth";
import { getTransporter, sendMail, wrapEmail } from "@/lib/mailer";

// בדיקת חיבור המייל — שולח מייל ניסיון לכתובת של נעמה
export async function POST(req) {
  const deny = await requireAdmin();
  if (deny) return deny;

  // בדיקה אילו משתני סביבה חסרים
  const missing = ["SMTP_HOST", "SMTP_USER", "SMTP_PASS"].filter((k) => !process.env[k]);
  if (missing.length) {
    return Response.json(
      { error: `חסרים פרטים בקובץ .env: ${missing.join(", ")}` },
      { status: 400 }
    );
  }

  const transporter = getTransporter();
  try {
    await transporter.verify(); // מוודא שההתחברות לשרת המייל תקינה
  } catch (e) {
    return Response.json(
      { error: "החיבור לשרת המייל נכשל: " + (e?.message || "שגיאה") },
      { status: 400 }
    );
  }

  const to = process.env.SMTP_USER;
  try {
    await sendMail({
      to,
      subject: "בדיקת מייל — נעמה יוניק ✓",
      html: wrapEmail(
        `<b>מעולה! המייל מחובר ועובד 🎉</b><br><br>
         זהו מייל ניסיון שנשלח מהדשבורד שלך.<br>
         מעכשיו כל מי שנרשם לרשימת התפוצה יקבל מייל אוטומטי,
         ותוכלי לשלוח מבצעים וטיפים לכולם.`
      ),
    });
    return Response.json({ ok: true, to });
  } catch (e) {
    return Response.json({ error: "השליחה נכשלה: " + (e?.message || "שגיאה") }, { status: 400 });
  }
}
