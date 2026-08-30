import nodemailer from "nodemailer";

// יוצר transporter מתוך משתני הסביבה (.env)
export function getTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null; // לא מוגדר עדיין
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

export async function sendMail({ to, subject, html }) {
  const transporter = getTransporter();
  if (!transporter) {
    console.warn("[mailer] SMTP לא מוגדר — המייל לא נשלח:", subject);
    return { skipped: true };
  }
  const from = process.env.MAIL_FROM || process.env.SMTP_USER;
  return transporter.sendMail({ from, to, subject, html });
}

// עטיפת מייל יפה בעברית
export function wrapEmail(inner) {
  return `<div dir="rtl" style="font-family:Arial,sans-serif;background:#fff5f9;padding:24px">
    <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 8px 24px rgba(184,44,99,.15)">
      <div style="background:linear-gradient(135deg,#f65b9c,#b82c63);padding:26px;text-align:center;color:#fff">
        <div style="font-size:30px">🎂 נעמה יוניק</div>
        <div style="opacity:.9;font-size:14px">עוגות וסדנאות בהתאמה אישית</div>
      </div>
      <div style="padding:28px;color:#5b2a42;line-height:1.7;font-size:16px">${inner}</div>
      <div style="padding:16px;text-align:center;color:#b82c63;font-size:12px;background:#fff5f9">
        נעמה יוניק · 052-7142775
      </div>
    </div>
  </div>`;
}
