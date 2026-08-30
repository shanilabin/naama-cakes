"use client";
import { useState } from "react";

export default function ContactForms({ phone, email }) {
  const telHref = "tel:" + (phone || "").replace(/[^0-9+]/g, "");
  const phoneDisplay = formatPhone(phone);

  return (
    <div className="forms">
      <LeadForm />
      <div>
        <SubscribeForm />
        <div className="contact-info" style={{ marginTop: 22 }}>
          <a href={telHref}>
            <span className="ci-ic">📞</span>
            <span>
              <span className="ci-t">טלפון להזמנות</span>
              <br />
              <span className="ci-v">{phoneDisplay}</span>
            </span>
          </a>
          {email && (
            <a href={"mailto:" + email}>
              <span className="ci-ic">✉️</span>
              <span>
                <span className="ci-t">אימייל</span>
                <br />
                <span className="ci-v">{email}</span>
              </span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function LeadForm() {
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });
  const [status, setStatus] = useState(null); // ok | err | loading
  const [err, setErr] = useState("");

  async function submit(e) {
    e.preventDefault();
    setStatus("loading");
    setErr("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "שגיאה");
      setStatus("ok");
      setForm({ name: "", phone: "", email: "", message: "" });
    } catch (e) {
      setErr(e.message);
      setStatus("err");
    }
  }

  if (status === "ok")
    return (
      <div className="form-card">
        <div className="form-ok">
          תודה {form.name ? "" : ""}! הפנייה נשלחה 🌸<br />
          נעמה תחזור אלייך בהקדם.
        </div>
        <button className="btn btn-ghost btn-sm" style={{ marginTop: 16 }} onClick={() => setStatus(null)}>
          שליחת פנייה נוספת
        </button>
      </div>
    );

  return (
    <form className="form-card" onSubmit={submit}>
      <h3>השאירו פרטים 💌</h3>
      <p className="hint">רוצים עוגה או סדנה? כתבו לנו וניצור קשר.</p>
      <div className="field">
        <label>שם *</label>
        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="השם שלך" />
      </div>
      <div className="field">
        <label>טלפון</label>
        <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="050-0000000" />
      </div>
      <div className="field">
        <label>אימייל</label>
        <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@email.com" />
      </div>
      <div className="field">
        <label>מה תרצו? (סוג אירוע, תאריך, רעיון...)</label>
        <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="ספרו לנו על האירוע..." />
      </div>
      {status === "err" && <div className="form-err">{err}</div>}
      <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center", marginTop: 6 }} disabled={status === "loading"}>
        {status === "loading" ? "שולח..." : "📩 שליחה"}
      </button>
    </form>
  );
}

function SubscribeForm() {
  const [form, setForm] = useState({ name: "", email: "" });
  const [status, setStatus] = useState(null);
  const [err, setErr] = useState("");

  async function submit(e) {
    e.preventDefault();
    setStatus("loading");
    setErr("");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "שגיאה");
      setStatus("ok");
    } catch (e) {
      setErr(e.message);
      setStatus("err");
    }
  }

  return (
    <form className="form-card" onSubmit={submit} style={{ background: "linear-gradient(135deg,var(--pink-500),var(--pink-700))", color: "#fff" }}>
      <h3 style={{ color: "#fff" }}>💌 טיפים ומבצעים</h3>
      <p className="hint" style={{ color: "#fff", opacity: 0.9 }}>
        הצטרפו לרשימת התפוצה וקבלו טיפים מתוקים ומבצעים ישירות למייל.
      </p>
      {status === "ok" ? (
        <div className="form-ok">🎉 נרשמת בהצלחה! תודה שהצטרפת לרשימת נעמה 🌸</div>
      ) : (
        <>
          <div className="field">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="שם (לא חובה)" />
          </div>
          <div className="field" style={{ marginBottom: 10 }}>
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="האימייל שלך *" />
          </div>
          {status === "err" && <div className="form-err">{err}</div>}
          <button className="btn btn-ghost" style={{ width: "100%", justifyContent: "center" }} disabled={status === "loading"}>
            {status === "loading" ? "מצרף..." : "הצטרפות ✨"}
          </button>
        </>
      )}
    </form>
  );
}

function formatPhone(p) {
  if (!p) return "";
  const d = p.replace(/[^0-9]/g, "");
  if (d.length === 10) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return p;
}
