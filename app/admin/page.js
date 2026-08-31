"use client";
import { useState, useEffect, useRef } from "react";

const api = {
  get: (u) => fetch(u).then((r) => r.json()),
  post: (u, b) => fetch(u, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json()),
  put: (u, b) => fetch(u, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json()),
  patch: (u, b) => fetch(u, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json()),
  del: (u) => fetch(u, { method: "DELETE" }).then((r) => r.json()),
};

// דחיסה/הקטנה של תמונה בדפדפן לפני העלאה — פותר מגבלת גודל בשרת + מאיץ טעינה.
// שומר על הפורמט (PNG נשאר PNG עם שקיפות), ומדלג על SVG/GIF.
async function resizeImage(file, maxDim = 1920, quality = 0.85) {
  try {
    if (!file.type?.startsWith("image/") || file.type === "image/svg+xml" || file.type === "image/gif") return file;
    const bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;
    if (Math.max(width, height) <= maxDim && file.size < 2_500_000) { bitmap.close?.(); return file; }
    const scale = Math.min(1, maxDim / Math.max(width, height));
    const w = Math.round(width * scale), h = Math.round(height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    canvas.getContext("2d").drawImage(bitmap, 0, 0, w, h);
    bitmap.close?.();
    const outType = file.type === "image/png" ? "image/png" : "image/jpeg";
    const blob = await new Promise((res) => canvas.toBlob(res, outType, quality));
    if (!blob || blob.size >= file.size) return file; // אם לא הרווחנו — משאירים מקורי
    return new File([blob], file.name, { type: outType });
  } catch {
    return file;
  }
}

// העלאת קובץ כ-body בינארי גולמי (לא multipart — שמפיל את Next 16).
// opts: { kind, categoryId, size }
async function uploadFile(file, opts = {}) {
  file = await resizeImage(file);
  const qs = new URLSearchParams();
  if (opts.kind) qs.set("kind", opts.kind);
  if (opts.categoryId) qs.set("categoryId", opts.categoryId);
  if (opts.size) qs.set("size", opts.size);
  const res = await fetch("/api/admin/upload?" + qs.toString(), {
    method: "POST",
    headers: { "Content-Type": file.type || "application/octet-stream" },
    body: file,
  });
  return res.json();
}

const TABS = [
  { id: "overview", label: "סקירה", icon: "📊" },
  { id: "leads", label: "לידים", icon: "📥" },
  { id: "gallery", label: "גלריה", icon: "🖼️" },
  { id: "banners", label: "פרסומות", icon: "📢" },
  { id: "workshops", label: "סדנאות", icon: "🎓" },
  { id: "prices", label: "מחירים", icon: "💰" },
  { id: "tips", label: "טיפים", icon: "💡" },
  { id: "subscribers", label: "רשימת תפוצה", icon: "📧" },
  { id: "settings", label: "הגדרות", icon: "⚙️" },
];

export default function Admin() {
  const [authed, setAuthed] = useState(null);
  const [tab, setTab] = useState("overview");

  useEffect(() => {
    api.get("/api/admin/stats").then((d) => setAuthed(!!d.authed));
  }, []);

  if (authed === null) return <div style={{ padding: 40, textAlign: "center" }}>טוען…</div>;
  if (!authed) return <Login onOk={() => setAuthed(true)} />;

  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <div className="a-brand">🎂 <span>ניהול · נעמה יוניק</span></div>
        <nav className="admin-nav">
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? "active" : ""} onClick={() => setTab(t.id)}>
              <span>{t.icon}</span> <span className="lbl">{t.label}</span>
            </button>
          ))}
          <button onClick={async () => { await api.post("/api/admin/logout", {}); location.reload(); }}>
            <span>🚪</span> <span className="lbl">יציאה</span>
          </button>
        </nav>
        <a href="/" target="_blank" style={{ display: "block", marginTop: 18, fontSize: ".85rem", color: "var(--pink-600)", fontWeight: 700 }}>
          👁️ צפייה באתר
        </a>
      </aside>
      <main className="admin-main">
        {tab === "overview" && <Overview />}
        {tab === "leads" && <Leads />}
        {tab === "gallery" && <GalleryAdmin />}
        {tab === "banners" && <Banners />}
        {tab === "workshops" && <Workshops />}
        {tab === "prices" && <Prices />}
        {tab === "tips" && <Tips />}
        {tab === "subscribers" && <Subscribers />}
        {tab === "settings" && <Settings />}
      </main>
    </div>
  );
}

/* ============ LOGIN ============ */
function Login({ onOk }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  async function submit(e) {
    e.preventDefault();
    const d = await api.post("/api/admin/login", { password: pw });
    if (d.ok) onOk();
    else setErr(d.error || "שגיאה");
  }
  return (
    <div className="login-box">
      <h1>🎂 ניהול נעמה יוניק</h1>
      <p style={{ opacity: 0.7, marginBottom: 18 }}>כניסת מנהל</p>
      <form onSubmit={submit}>
        <input className="a-input" style={{ width: "100%", marginBottom: 12 }} type="password" placeholder="סיסמה" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus />
        {err && <div className="form-err" style={{ marginBottom: 12 }}>{err}</div>}
        <button className="a-btn save" style={{ width: "100%", padding: 12 }}>כניסה</button>
      </form>
    </div>
  );
}

/* ============ OVERVIEW ============ */
function Overview() {
  const [d, setD] = useState(null);
  useEffect(() => { api.get("/api/admin/stats").then(setD); }, []);
  if (!d) return <p>טוען…</p>;
  const c = d.counts || {};
  return (
    <>
      <h1>📊 סקירה כללית</h1>
      <div className="stats">
        <Stat n={c.leads} l="לידים" />
        <Stat n={c.subscribers} l="נרשמים לתפוצה" />
        <Stat n={c.workshops} l="סדנאות" />
        <Stat n={c.tips} l="טיפים" />
      </div>
      <div className="panel">
        <h3 style={{ color: "var(--pink-700)", marginBottom: 12 }}>📥 לידים אחרונים</h3>
        {(!d.recentLeads || d.recentLeads.length === 0) && <p style={{ opacity: 0.6 }}>עדיין אין פניות.</p>}
        {d.recentLeads?.map((l) => (
          <div className="a-row" key={l.id}>
            <b>{l.name}</b>
            <span>{l.phone}</span>
            <span style={{ opacity: 0.7 }}>{l.email}</span>
            <span style={{ flex: 1, minWidth: 120, opacity: 0.8 }}>{l.message?.slice(0, 60)}</span>
            <span style={{ opacity: 0.5, fontSize: ".8rem" }}>{new Date(l.createdAt).toLocaleDateString("he-IL")}</span>
          </div>
        ))}
      </div>
    </>
  );
}
const Stat = ({ n, l }) => (
  <div className="stat"><div className="n">{n ?? 0}</div><div className="l">{l}</div></div>
);

/* ============ LEADS ============ */
function Leads() {
  const [items, setItems] = useState([]);
  const load = () => api.get("/api/admin/leads").then(setItems);
  useEffect(() => { load(); }, []);
  return (
    <>
      <h1>📥 לידים ({items.length})</h1>
      <div className="panel">
        {items.length === 0 && <p style={{ opacity: 0.6 }}>עדיין אין פניות.</p>}
        {items.map((l) => (
          <div className="a-row" key={l.id} style={{ opacity: l.handled ? 0.5 : 1 }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <b>{l.name}</b> {l.handled && <span className="tag-pill">טופל</span>}
              <div style={{ fontSize: ".9rem", opacity: 0.8 }}>
                📞 {l.phone || "—"} · ✉️ {l.email || "—"}
              </div>
              {l.message && <div style={{ fontSize: ".9rem", marginTop: 4 }}>{l.message}</div>}
              <div style={{ fontSize: ".75rem", opacity: 0.5 }}>{new Date(l.createdAt).toLocaleString("he-IL")}</div>
            </div>
            <button className="a-btn ghost" onClick={async () => { await api.patch(`/api/admin/leads/${l.id}`, { handled: !l.handled }); load(); }}>
              {l.handled ? "סמן כלא טופל" : "✓ טופל"}
            </button>
            <button className="a-btn del" onClick={async () => { if (confirm("למחוק?")) { await api.del(`/api/admin/leads/${l.id}`); load(); } }}>מחק</button>
          </div>
        ))}
      </div>
    </>
  );
}

/* ============ GALLERY ============ */
function GalleryAdmin() {
  const [cats, setCats] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [newCat, setNewCat] = useState("");
  const loadCats = () => api.get("/api/admin/categories").then(setCats);
  const loadPhotos = () => api.get("/api/admin/photos").then(setPhotos);
  useEffect(() => { loadCats(); loadPhotos(); }, []);

  async function addCat() {
    if (!newCat.trim()) return;
    await api.post("/api/admin/categories", { name: newCat });
    setNewCat(""); loadCats();
  }

  // הזזת תמונה קדימה/אחורה + שמירת הסדר
  async function movePhoto(index, dir) {
    const arr = [...photos];
    const j = index + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[index], arr[j]] = [arr[j], arr[index]];
    setPhotos(arr); // עדכון מיידי במסך
    await Promise.all(
      arr.map((ph, i) => (ph.sort !== i ? api.put(`/api/admin/photos/${ph.id}`, { sort: i }) : null)).filter(Boolean)
    );
    loadPhotos();
  }

  // הזזת קטגוריה מעלה/מטה + שמירת הסדר (משפיע על הסדר באתר)
  async function moveCat(index, dir) {
    const arr = [...cats];
    const j = index + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[index], arr[j]] = [arr[j], arr[index]];
    setCats(arr);
    await Promise.all(
      arr.map((c, i) => (c.sort !== i ? api.put(`/api/admin/categories/${c.id}`, { sort: i }) : null)).filter(Boolean)
    );
    loadCats();
  }

  return (
    <>
      <h1>🖼️ ניהול גלריה</h1>

      <div className="panel">
        <h3 style={{ color: "var(--pink-700)", marginBottom: 4 }}>קטגוריות</h3>
        <p style={{ opacity: 0.65, fontSize: ".85rem", marginBottom: 10 }}>הסדר כאן קובע את סדר הקטגוריות באתר — הזיזי עם ⬆️ / ⬇️.</p>
        {cats.map((c, i) => (
          <div className="a-row" key={c.id}>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <button className="a-btn ghost" style={{ padding: "1px 8px", lineHeight: 1.2 }} disabled={i === 0} onClick={() => moveCat(i, -1)} title="למעלה">⬆️</button>
              <button className="a-btn ghost" style={{ padding: "1px 8px", lineHeight: 1.2 }} disabled={i === cats.length - 1} onClick={() => moveCat(i, 1)} title="למטה">⬇️</button>
            </div>
            <input className="a-input" style={{ width: 60 }} defaultValue={c.emoji} onBlur={(e) => api.put(`/api/admin/categories/${c.id}`, { emoji: e.target.value })} />
            <input className="a-input" defaultValue={c.name} onBlur={(e) => api.put(`/api/admin/categories/${c.id}`, { name: e.target.value })} />
            <span className="tag-pill">{c._count?.photos ?? 0} תמונות</span>
            <button className="a-btn del" onClick={async () => { if (confirm("למחוק קטגוריה? התמונות יישארו ללא קטגוריה.")) { await api.del(`/api/admin/categories/${c.id}`); loadCats(); loadPhotos(); } }}>מחק</button>
          </div>
        ))}
        <div className="a-row">
          <input className="a-input" placeholder="שם קטגוריה חדשה" value={newCat} onChange={(e) => setNewCat(e.target.value)} />
          <button className="a-btn add" onClick={addCat}>+ הוספת קטגוריה</button>
        </div>
      </div>

      <div className="panel">
        <h3 style={{ color: "var(--pink-700)", marginBottom: 10 }}>העלאת תמונות</h3>
        <Uploader cats={cats} onDone={loadPhotos} />
        {photos.length > 0 && (
          <p style={{ opacity: 0.65, fontSize: ".88rem", margin: "14px 0 4px" }}>
            🎯 לכל תמונה: בחרי קטגוריה, גודל בפסיפס, וסדרי את הסדר עם "קדימה/אחורה".
          </p>
        )}
        <div className="photo-grid">
          {photos.map((p, i) => (
            <PhotoTile key={p.id} p={p} index={i} total={photos.length} cats={cats} onChange={loadPhotos} onMove={movePhoto} />
          ))}
        </div>
        {photos.length === 0 && <p style={{ opacity: 0.6, marginTop: 12 }}>עדיין לא הועלו תמונות.</p>}
      </div>
    </>
  );
}

function Uploader({ cats, onDone }) {
  const fileRef = useRef();
  const [catId, setCatId] = useState("");
  const [size, setSize] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload(files) {
    if (!files?.length) return;
    setBusy(true);
    for (const file of files) {
      await uploadFile(file, { categoryId: catId, size });
    }
    setBusy(false);
    if (fileRef.current) fileRef.current.value = "";
    onDone();
  }

  return (
    <div>
      <div className="a-row" style={{ borderBottom: "none" }}>
        <select className="a-input" value={catId} onChange={(e) => setCatId(e.target.value)}>
          <option value="">— בחרי קטגוריה —</option>
          {cats.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
        </select>
        <select className="a-input" value={size} onChange={(e) => setSize(e.target.value)} title="גודל בפסיפס">
          <option value="">גודל רגיל</option>
          <option value="big">גדול</option>
          <option value="wide">רחב</option>
          <option value="tall">גבוה</option>
        </select>
      </div>
      <div className="upload-zone" onClick={() => fileRef.current?.click()}>
        {busy ? "מעלה…" : "📤 לחצי לבחירת תמונות מהמחשב (אפשר כמה יחד)"}
        <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => upload([...e.target.files])} />
      </div>
    </div>
  );
}

function PhotoTile({ p, index, total, cats, onChange, onMove }) {
  return (
    <div className="photo-card" title={p.title}>
      <div className="photo-thumb">
        <img src={p.url} alt={p.title} />
        <button className="x" onClick={async () => { if (confirm("למחוק תמונה?")) { await api.del(`/api/admin/photos/${p.id}`); onChange(); } }}>✕</button>
        <span className="photo-pos">#{index + 1}</span>
      </div>
      <div className="photo-ctrls">
        <select
          value={p.categoryId || ""}
          onChange={async (e) => { await api.put(`/api/admin/photos/${p.id}`, { categoryId: e.target.value || null }); onChange(); }}
        >
          <option value="">ללא קטגוריה</option>
          {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select
          value={p.size || ""}
          onChange={async (e) => { await api.put(`/api/admin/photos/${p.id}`, { size: e.target.value }); onChange(); }}
          title="גודל בפסיפס"
        >
          <option value="">גודל רגיל</option>
          <option value="big">גדול</option>
          <option value="wide">רחב</option>
          <option value="tall">גבוה</option>
        </select>
        <div className="move-row">
          <button disabled={index === 0} onClick={() => onMove(index, -1)}>◀ קדימה</button>
          <button disabled={index === total - 1} onClick={() => onMove(index, 1)}>אחורה ▶</button>
        </div>
      </div>
    </div>
  );
}

/* ============ BANNERS / פרסומות ============ */
function Banners() {
  const [items, setItems] = useState([]);
  const [workshops, setWorkshops] = useState([]);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef();
  const load = () => api.get("/api/admin/banners").then(setItems);
  useEffect(() => {
    load();
    api.get("/api/admin/workshops").then(setWorkshops);
  }, []);

  async function uploadBanner(file) {
    if (!file) return;
    setBusy(true);
    const r = await uploadFile(file, { kind: "bare" });
    if (r.url) await api.post("/api/admin/banners", { image: r.url });
    setBusy(false);
    if (fileRef.current) fileRef.current.value = "";
    load();
  }

  return (
    <>
      <h1>📢 ניהול פרסומות</h1>
      <p style={{ opacity: 0.75, marginBottom: 16 }}>
        פרסומת = תמונה רוחב-מלא שמופיעה בעמוד הראשי (מתחת לפתיחה) ומקושרת לסדנה. לחיצה עליה מובילה לעמוד הסדנה.
      </p>

      <div className="panel">
        <div className="upload-zone" onClick={() => fileRef.current?.click()}>
          {busy ? "מעלה…" : "📤 העלאת תמונת פרסומת חדשה (רוחב מלא, מלבן רחב)"}
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => uploadBanner(e.target.files[0])} />
        </div>
      </div>

      {items.map((b) => (
        <div className="panel" key={b.id}>
          <div className="a-row" style={{ borderBottom: "none", alignItems: "flex-start" }}>
            <img src={b.image} alt="" style={{ width: 180, borderRadius: 12, boxShadow: "var(--shadow)" }} />
            <div style={{ flex: 1, minWidth: 220, display: "flex", flexDirection: "column", gap: 10 }}>
              <label style={lbl}>
                כותרת על התמונה (אופציונלי)
                <input className="a-input" style={{ width: "100%" }} defaultValue={b.title} placeholder="למשל: סדנת בת מצווה — הרשמה!"
                  onBlur={(e) => api.put(`/api/admin/banners/${b.id}`, { title: e.target.value })} />
              </label>
              <label style={lbl}>
                מקשר לסדנה
                <select className="a-input" style={{ width: "100%" }} defaultValue={b.workshopId || ""}
                  onChange={(e) => api.put(`/api/admin/banners/${b.id}`, { workshopId: e.target.value || null })}>
                  <option value="">— בלי קישור —</option>
                  {workshops.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </label>
              <label style={lbl}>
                טקסט הכפתור
                <input className="a-input" style={{ width: 200 }} defaultValue={b.buttonText} placeholder="לפרטים"
                  onBlur={(e) => api.put(`/api/admin/banners/${b.id}`, { buttonText: e.target.value })} />
              </label>
              <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                <label style={{ display: "flex", gap: 6, alignItems: "center", fontWeight: 600 }}>
                  <input type="checkbox" defaultChecked={b.active} onChange={(e) => api.put(`/api/admin/banners/${b.id}`, { active: e.target.checked })} />
                  מוצג באתר
                </label>
                <button className="a-btn del" onClick={async () => { if (confirm("למחוק פרסומת?")) { await api.del(`/api/admin/banners/${b.id}`); load(); } }}>מחק</button>
              </div>
            </div>
          </div>
          {b.workshop && <span className="tag-pill">🔗 {b.workshop.name}</span>}
        </div>
      ))}
      {items.length === 0 && <div className="panel"><p style={{ opacity: 0.6 }}>אין פרסומות עדיין. העלי תמונה למעלה כדי להתחיל.</p></div>}
    </>
  );
}

/* ============ WORKSHOPS ============ */
function Workshops() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const load = () => api.get("/api/admin/workshops").then(setItems);
  useEffect(() => { load(); }, []);

  async function add() {
    const w = await api.post("/api/admin/workshops", { name: "סדנה חדשה" });
    load(); setEditing(w);
  }

  if (editing) return <WorkshopEditor ws={editing} onClose={() => { setEditing(null); load(); }} />;

  return (
    <>
      <h1>🎓 ניהול סדנאות</h1>
      <button className="a-btn add" onClick={add} style={{ marginBottom: 16 }}>+ סדנה חדשה</button>
      <div className="panel">
        {items.map((w) => (
          <div className="a-row" key={w.id}>
            <span style={{ fontSize: "1.6rem" }}>{w.icon}</span>
            <b style={{ flex: 1, minWidth: 140 }}>{w.name}</b>
            <span className="tag-pill">{w.price || "—"}</span>
            {!w.published && <span className="tag-pill" style={{ background: "#eee" }}>מוסתר</span>}
            <a className="a-btn ghost" href={`/workshops/${w.slug}`} target="_blank">👁️</a>
            <button className="a-btn save" onClick={() => setEditing(w)}>עריכה</button>
            <button className="a-btn del" onClick={async () => { if (confirm("למחוק סדנה?")) { await api.del(`/api/admin/workshops/${w.id}`); load(); } }}>מחק</button>
          </div>
        ))}
        {items.length === 0 && <p style={{ opacity: 0.6 }}>אין סדנאות עדיין.</p>}
      </div>
    </>
  );
}

function WorkshopEditor({ ws, onClose }) {
  const [f, setF] = useState({
    ...ws,
    learn: (safe(ws.learn)).join("\n"),
    includes: (safe(ws.includes)).join("\n"),
    gallery: (safe(ws.gallery)),
  });
  const [saving, setSaving] = useState(false);
  const coverRef = useRef();
  const galRef = useRef();

  function set(k, v) { setF((p) => ({ ...p, [k]: v })); }

  async function save() {
    setSaving(true);
    await api.put(`/api/admin/workshops/${ws.id}`, {
      name: f.name, icon: f.icon, cover: f.cover, lessons: f.lessons, level: f.level,
      price: f.price, short: f.short, intro: f.intro, published: f.published,
      learn: f.learn.split("\n").map((s) => s.trim()).filter(Boolean),
      includes: f.includes.split("\n").map((s) => s.trim()).filter(Boolean),
      gallery: f.gallery,
    });
    setSaving(false);
    onClose();
  }

  async function uploadBare(file) {
    const r = await uploadFile(file, { kind: "bare" });
    return r.url;
  }

  return (
    <>
      <button className="back-link" onClick={onClose}>→ חזרה לרשימה</button>
      <h1>עריכת סדנה</h1>
      <div className="panel">
        <div className="a-row" style={{ borderBottom: "none" }}>
          <input className="a-input" style={{ width: 70 }} value={f.icon} onChange={(e) => set("icon", e.target.value)} title="אייקון" />
          <input className="a-input" style={{ flex: 1 }} placeholder="שם הסדנה" value={f.name} onChange={(e) => set("name", e.target.value)} />
          <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <input type="checkbox" checked={f.published} onChange={(e) => set("published", e.target.checked)} /> מוצג באתר
          </label>
        </div>
        <div className="a-row" style={{ borderBottom: "none" }}>
          <input className="a-input" placeholder="מספר מפגשים (למשל: 6 מפגשים)" value={f.lessons} onChange={(e) => set("lessons", e.target.value)} />
          <input className="a-input" placeholder="רמה / קהל (למשל: למתחילות)" value={f.level} onChange={(e) => set("level", e.target.value)} />
          <input className="a-input" placeholder="מחיר (למשל: 250 ₪)" value={f.price} onChange={(e) => set("price", e.target.value)} />
        </div>
        <div style={{ margin: "10px 0" }}>
          <label style={lbl}>תיאור קצר (מופיע בקובייה בעמוד הראשי)</label>
          <textarea className="a-input" value={f.short} onChange={(e) => set("short", e.target.value)} />
        </div>
        <div style={{ margin: "10px 0" }}>
          <label style={lbl}>פסקת פתיחה (בעמוד הסדנה)</label>
          <textarea className="a-input" value={f.intro} onChange={(e) => set("intro", e.target.value)} />
        </div>
        <div className="two-col" style={{ gap: 16 }}>
          <div>
            <label style={lbl}>✨ מה לומדים (שורה לכל פריט)</label>
            <textarea className="a-input" value={f.learn} onChange={(e) => set("learn", e.target.value)} />
          </div>
          <div>
            <label style={lbl}>🎁 מה מקבלים (שורה לכל פריט)</label>
            <textarea className="a-input" value={f.includes} onChange={(e) => set("includes", e.target.value)} />
          </div>
        </div>

        {/* Cover */}
        <div style={{ margin: "14px 0" }}>
          <label style={lbl}>תמונת שער</label>
          <div className="a-row" style={{ borderBottom: "none" }}>
            {f.cover ? <img src={f.cover} className="thumb" /> : <div className="thumb" style={{ display: "grid", placeItems: "center" }}>{f.icon}</div>}
            <button className="a-btn ghost" onClick={() => coverRef.current?.click()}>📤 העלאת שער</button>
            {f.cover && <button className="a-btn del" onClick={() => set("cover", "")}>הסר</button>}
            <input ref={coverRef} type="file" accept="image/*" hidden onChange={async (e) => { if (e.target.files[0]) set("cover", await uploadBare(e.target.files[0])); }} />
          </div>
        </div>

        {/* Gallery */}
        <div style={{ margin: "14px 0" }}>
          <label style={lbl}>תמונות לדוגמה (גלריית הסדנה)</label>
          <div className="ws-gallery" style={{ marginTop: 8 }}>
            {f.gallery.map((src, i) => (
              <div className="g" key={i} style={{ position: "relative" }}>
                <img src={src} />
                <button className="x" style={{ position: "absolute", top: 4, insetInlineEnd: 4 }} onClick={() => set("gallery", f.gallery.filter((_, j) => j !== i))}>✕</button>
              </div>
            ))}
          </div>
          <button className="a-btn ghost" style={{ marginTop: 8 }} onClick={() => galRef.current?.click()}>📤 הוספת תמונות לגלריה</button>
          <input ref={galRef} type="file" accept="image/*" multiple hidden onChange={async (e) => {
            const urls = [];
            for (const file of [...e.target.files]) urls.push(await uploadBare(file));
            set("gallery", [...f.gallery, ...urls]);
          }} />
        </div>

        <button className="a-btn save" style={{ padding: "12px 30px", marginTop: 10 }} onClick={save} disabled={saving}>
          {saving ? "שומר…" : "💾 שמירה"}
        </button>
      </div>
    </>
  );
}
const lbl = { display: "block", fontWeight: 600, fontSize: ".85rem", marginBottom: 4 };
function safe(s) { try { const a = JSON.parse(s || "[]"); return Array.isArray(a) ? a : []; } catch { return []; } }

/* ============ PRICES ============ */
function Prices() {
  const [items, setItems] = useState([]);
  const load = () => api.get("/api/admin/prices").then(setItems);
  useEffect(() => { load(); }, []);
  return (
    <>
      <h1>💰 ניהול מחירים</h1>
      <button className="a-btn add" style={{ marginBottom: 16 }} onClick={async () => { await api.post("/api/admin/prices", { name: "פריט חדש" }); load(); }}>+ פריט מחיר</button>
      <div className="panel">
        {items.map((p) => (
          <div className="a-row" key={p.id}>
            <input className="a-input" style={{ width: 56 }} defaultValue={p.emoji} onBlur={(e) => api.put(`/api/admin/prices/${p.id}`, { emoji: e.target.value })} />
            <input className="a-input" placeholder="שם" defaultValue={p.name} onBlur={(e) => api.put(`/api/admin/prices/${p.id}`, { name: e.target.value })} />
            <input className="a-input" style={{ flex: 1 }} placeholder="תיאור" defaultValue={p.descr} onBlur={(e) => api.put(`/api/admin/prices/${p.id}`, { descr: e.target.value })} />
            <input className="a-input" style={{ width: 90 }} placeholder="מחיר" defaultValue={p.price} onBlur={(e) => api.put(`/api/admin/prices/${p.id}`, { price: e.target.value })} />
            <input className="a-input" style={{ width: 100 }} placeholder="יחידה" defaultValue={p.unit} onBlur={(e) => api.put(`/api/admin/prices/${p.id}`, { unit: e.target.value })} />
            <input className="a-input" style={{ width: 100 }} placeholder="תווית" defaultValue={p.badge} onBlur={(e) => api.put(`/api/admin/prices/${p.id}`, { badge: e.target.value })} />
            <button className="a-btn del" onClick={async () => { if (confirm("למחוק?")) { await api.del(`/api/admin/prices/${p.id}`); load(); } }}>מחק</button>
          </div>
        ))}
      </div>
      <p style={{ opacity: 0.6, fontSize: ".85rem" }}>💡 השינויים נשמרים אוטומטית כשעוזבים את השדה.</p>
    </>
  );
}

/* ============ TIPS ============ */
function Tips() {
  const [items, setItems] = useState([]);
  const load = () => api.get("/api/admin/tips").then(setItems);
  useEffect(() => { load(); }, []);
  return (
    <>
      <h1>💡 ניהול טיפים</h1>
      <button className="a-btn add" style={{ marginBottom: 16 }} onClick={async () => { await api.post("/api/admin/tips", { title: "טיפ חדש" }); load(); }}>+ טיפ חדש</button>
      <div className="panel">
        {items.map((t) => (
          <div className="a-row" key={t.id} style={{ flexDirection: "column", alignItems: "stretch" }}>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input className="a-input" style={{ flex: 1, fontWeight: 700 }} defaultValue={t.title} onBlur={(e) => api.put(`/api/admin/tips/${t.id}`, { title: e.target.value })} />
              <span className="tag-pill">❤️ {t.likes}</span>
              <button className="a-btn del" onClick={async () => { if (confirm("למחוק?")) { await api.del(`/api/admin/tips/${t.id}`); load(); } }}>מחק</button>
            </div>
            <textarea className="a-input" style={{ marginTop: 8 }} defaultValue={t.body} onBlur={(e) => api.put(`/api/admin/tips/${t.id}`, { body: e.target.value })} />
          </div>
        ))}
      </div>
      <p style={{ opacity: 0.6, fontSize: ".85rem" }}>💡 השינויים נשמרים אוטומטית כשעוזבים את השדה.</p>
    </>
  );
}

/* ============ SUBSCRIBERS + BROADCAST ============ */
function Subscribers() {
  const [items, setItems] = useState([]);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState(null);
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);
  const load = () => api.get("/api/admin/subscribers").then(setItems);
  useEffect(() => { load(); }, []);

  const emailList = items.map((s) => s.email).join(", ");

  function copyEmails() {
    navigator.clipboard.writeText(emailList).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  }

  async function send() {
    if (!subject || !body) { setMsg({ t: "err", m: "נא למלא נושא ותוכן" }); return; }
    if (!confirm(`לשלוח מייל ל-${items.length} נמענים?`)) return;
    setSending(true); setMsg(null);
    const r = await api.post("/api/admin/broadcast", { subject, body });
    setSending(false);
    if (r.error) setMsg({ t: "err", m: r.error });
    else { setMsg({ t: "ok", m: `נשלח ל-${r.sent} נמענים 🎉` }); setSubject(""); setBody(""); }
  }

  return (
    <>
      <h1>📧 רשימת תפוצה ({items.length})</h1>

      <div className="panel">
        <h3 style={{ color: "var(--pink-700)", marginBottom: 10 }}>✍️ שליחת מבצע/עדכון לכל הרשומים</h3>
        <div className="field"><input className="a-input" style={{ width: "100%" }} placeholder="נושא המייל" value={subject} onChange={(e) => setSubject(e.target.value)} /></div>
        <textarea className="a-input" style={{ width: "100%", minHeight: 150, marginTop: 10 }} placeholder="תוכן המייל… (אפשר לכתוב חופשי, שורות חדשות יישמרו)" value={body} onChange={(e) => setBody(e.target.value)} />
        {msg && <div className={msg.t === "ok" ? "form-ok" : "form-err"} style={{ marginTop: 10 }}>{msg.m}</div>}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginTop: 12 }}>
          <button className="a-btn save" style={{ padding: "12px 26px" }} onClick={send} disabled={sending || !items.length}>
            {sending ? "שולח…" : `📤 שליחה ל-${items.length} נמענים`}
          </button>
          <button className="a-btn ghost" style={{ padding: "12px 20px" }} onClick={copyEmails} disabled={!items.length} title="גיבוי: להעתיק את הכתובות ולשלוח מהמייל הרגיל">
            📋 העתקת הכתובות
          </button>
          {copied && <span className="form-ok" style={{ padding: "8px 14px" }}>הועתק ✓</span>}
        </div>
        <p style={{ opacity: 0.6, fontSize: ".82rem", marginTop: 10 }}>
          💡 השליחה עובדת אחרי חיבור המייל (הגדרות → בדיקת מייל). לא מחובר עדיין? השתמשי ב"העתקת הכתובות" ושלחי מהג'ימייל ב-BCC.
        </p>
      </div>

      <div className="panel">
        <h3 style={{ color: "var(--pink-700)", marginBottom: 10 }}>הרשומים</h3>
        {items.length === 0 && <p style={{ opacity: 0.6 }}>אין נרשמים עדיין.</p>}
        {items.map((s) => (
          <div className="a-row" key={s.id}>
            <b style={{ minWidth: 120 }}>{s.name || "—"}</b>
            <span style={{ flex: 1, direction: "ltr", textAlign: "start" }}>{s.email}</span>
            <span style={{ opacity: 0.5, fontSize: ".8rem" }}>{new Date(s.createdAt).toLocaleDateString("he-IL")}</span>
            <button className="a-btn del" onClick={async () => { if (confirm("להסיר מהרשימה?")) { await api.del(`/api/admin/subscribers/${s.id}`); load(); } }}>הסר</button>
          </div>
        ))}
      </div>
    </>
  );
}

/* ============ SETTINGS ============ */
function Settings() {
  const [s, setS] = useState(null);
  const [saved, setSaved] = useState(false);
  const [mail, setMail] = useState({ busy: false, msg: null });
  const logoRef = useRef();
  const roundRef = useRef();
  useEffect(() => { api.get("/api/admin/settings").then(setS); }, []);

  if (!s) return <p>טוען…</p>;

  async function testMail() {
    setMail({ busy: true, msg: null });
    const r = await api.post("/api/admin/mail-test", {});
    if (r.ok) setMail({ busy: false, msg: { t: "ok", m: `נשלח מייל ניסיון ל-${r.to} ✓ בדקי את תיבת הדואר.` } });
    else setMail({ busy: false, msg: { t: "err", m: r.error || "שגיאה" } });
  }

  async function uploadLogo(field, file) {
    if (!file) return;
    const r = await uploadFile(file, { kind: "bare" });
    if (r.url) {
      setS((prev) => ({ ...prev, [field]: r.url }));
      await api.put("/api/admin/settings", { [field]: r.url });
    }
  }
  const fields = [
    { k: "brandName", l: "שם העסק" },
    { k: "tagline", l: "סלוגן" },
    { k: "phone", l: "טלפון" },
    { k: "email", l: "אימייל" },
    { k: "heroText", l: "טקסט פתיחה (מתחת לסלוגן)" },
  ];
  async function save() {
    await api.put("/api/admin/settings", s);
    setSaved(true); setTimeout(() => setSaved(false), 2500);
  }
  return (
    <>
      <h1>⚙️ הגדרות כלליות</h1>

      <div className="panel" style={{ maxWidth: 560 }}>
        <h3 style={{ color: "var(--pink-700)", marginBottom: 6 }}>🎀 לוגו</h3>
        <p style={{ opacity: 0.7, fontSize: ".9rem", marginBottom: 14 }}>
          העלי את הלוגו הראשי (אופקי) ואת הלוגו העגול. מומלץ קובץ PNG עם רקע שקוף.
        </p>
        <div className="two-col" style={{ gap: 16 }}>
          <div>
            <label style={lbl}>לוגו ראשי (אופקי — לראש העמוד)</label>
            <div style={{ background: "var(--pink-50)", borderRadius: 12, padding: 12, textAlign: "center", marginBottom: 8, minHeight: 70, display: "grid", placeItems: "center" }}>
              {s.logo ? <img src={s.logo} alt="" style={{ maxWidth: "100%", maxHeight: 90 }} /> : <span style={{ opacity: 0.5 }}>אין לוגו עדיין</span>}
            </div>
            <button className="a-btn ghost" onClick={() => logoRef.current?.click()}>📤 העלאת לוגו ראשי</button>
            {s.logo && <button className="a-btn del" style={{ marginInlineStart: 8 }} onClick={async () => { setS({ ...s, logo: "" }); await api.put("/api/admin/settings", { logo: "" }); }}>הסר</button>}
            <input ref={logoRef} type="file" accept="image/*" hidden onChange={(e) => uploadLogo("logo", e.target.files[0])} />
          </div>
          <div>
            <label style={lbl}>לוגו עגול (לתפריט ולאייקון)</label>
            <div style={{ background: "var(--pink-50)", borderRadius: 12, padding: 12, textAlign: "center", marginBottom: 8, minHeight: 70, display: "grid", placeItems: "center" }}>
              {s.logoRound ? <img src={s.logoRound} alt="" style={{ maxHeight: 90, borderRadius: "50%" }} /> : <span style={{ opacity: 0.5 }}>אין לוגו עדיין</span>}
            </div>
            <button className="a-btn ghost" onClick={() => roundRef.current?.click()}>📤 העלאת לוגו עגול</button>
            {s.logoRound && <button className="a-btn del" style={{ marginInlineStart: 8 }} onClick={async () => { setS({ ...s, logoRound: "" }); await api.put("/api/admin/settings", { logoRound: "" }); }}>הסר</button>}
            <input ref={roundRef} type="file" accept="image/*" hidden onChange={(e) => uploadLogo("logoRound", e.target.files[0])} />
          </div>
        </div>
      </div>

      <div className="panel" style={{ maxWidth: 560 }}>
        {fields.map((fld) => (
          <div className="field" key={fld.k}>
            <label>{fld.l}</label>
            {fld.k === "heroText" ? (
              <textarea className="a-input" style={{ width: "100%" }} value={s[fld.k] || ""} onChange={(e) => setS({ ...s, [fld.k]: e.target.value })} />
            ) : (
              <input className="a-input" style={{ width: "100%" }} value={s[fld.k] || ""} onChange={(e) => setS({ ...s, [fld.k]: e.target.value })} />
            )}
          </div>
        ))}
        {saved && <div className="form-ok" style={{ marginBottom: 10 }}>נשמר ✓</div>}
        <button className="a-btn save" style={{ padding: "12px 30px" }} onClick={save}>💾 שמירה</button>
      </div>

      <div className="panel" style={{ maxWidth: 560 }}>
        <h3 style={{ color: "var(--pink-700)", marginBottom: 6 }}>📧 בדיקת חיבור מייל</h3>
        <p style={{ opacity: 0.7, fontSize: ".9rem", marginBottom: 12 }}>
          לחצי לשליחת מייל ניסיון לכתובת שהוגדרה בקובץ <code>.env</code>. אם מגיע מייל — הכל מחובר ✓
        </p>
        {mail.msg && <div className={mail.msg.t === "ok" ? "form-ok" : "form-err"} style={{ marginBottom: 12 }}>{mail.msg.m}</div>}
        <button className="a-btn ghost" style={{ padding: "12px 24px" }} onClick={testMail} disabled={mail.busy}>
          {mail.busy ? "שולח…" : "📨 שליחת מייל ניסיון"}
        </button>
      </div>
    </>
  );
}
