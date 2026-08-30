import Link from "next/link";
import { notFound } from "next/navigation";
import { getWorkshop } from "@/lib/getSiteData";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const w = await getWorkshop(slug);
  if (!w) return { title: "סדנה לא נמצאה" };
  return { title: `${w.name} · נעמה יוניק`, description: w.short };
}

export default async function WorkshopPage({ params }) {
  const { slug } = await params;
  const w = await getWorkshop(slug);
  if (!w || !w.published) notFound();

  const phone = w.settings.phone || "0527142775";
  const brand = w.settings.brandName || "נעמה | קסמים מתוקים";
  const logoRound = w.settings.logoRound || "";
  const telHref = "tel:" + phone.replace(/[^0-9+]/g, "");
  const phoneDisplay = phone.length === 10 ? `${phone.slice(0, 3)}-${phone.slice(3)}` : phone;

  return (
    <>
      {/* NAV */}
      <header className="nav">
        <div className="wrap nav-inner">
          <Link href="/" className="brand">
            {logoRound ? <img className="logo-round" src={logoRound} alt={brand} /> : <span className="logo">🎂</span>}{" "}
            {brand}
          </Link>
          <nav className="menu">
            <Link href="/#workshops">כל הסדנאות</Link>
            <Link href="/#contact">צור קשר</Link>
          </nav>
        </div>
      </header>

      {/* HERO */}
      <section className="ws-hero">
        {w.cover && <img className="bg" src={w.cover} alt={w.name} />}
        <div className="z">
          <div className="ic">{w.icon}</div>
          <h1>{w.name}</h1>
          <div className="meta">
            {w.lessons && <span className="pill">🗓️ {w.lessons}</span>}
            {w.level && <span className="pill">👥 {w.level}</span>}
            {w.price && <span className="pill">💰 {w.price}</span>}
          </div>
        </div>
      </section>

      {/* BODY */}
      <section className="block">
        <div className="wrap">
          <Link href="/#workshops" className="back-link">
            → חזרה לכל הסדנאות
          </Link>

          {w.intro && (
            <p style={{ fontSize: "1.15rem", opacity: 0.85, maxWidth: 760, margin: "16px 0 40px", lineHeight: 1.8 }}>
              {w.intro}
            </p>
          )}

          <div className="two-col">
            {w.learn.length > 0 && (
              <div className="list-card">
                <h3>✨ מה לומדים</h3>
                <ul>
                  {w.learn.map((x, i) => (
                    <li key={i}>{x}</li>
                  ))}
                </ul>
              </div>
            )}
            {w.includes.length > 0 && (
              <div className="list-card gift-card">
                <h3>🎁 מה מקבלים</h3>
                <ul>
                  {w.includes.map((x, i) => (
                    <li key={i}>{x}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* גלריית דוגמאות */}
          {w.gallery.length > 0 && (
            <>
              <h3 style={{ color: "var(--pink-700)", fontSize: "1.5rem", margin: "44px 0 4px" }}>תמונות מהסדנה</h3>
              <div className="ws-gallery">
                {w.gallery.map((src, i) => (
                  <div className="g" key={i}>
                    {src ? <img src={src} alt={`${w.name} ${i + 1}`} /> : "🎂"}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* CTA */}
          <div
            style={{
              marginTop: 50,
              background: "linear-gradient(135deg,var(--pink-500),var(--pink-700))",
              color: "#fff",
              borderRadius: 28,
              padding: "44px 24px",
              textAlign: "center",
            }}
          >
            <h2 style={{ fontSize: "1.9rem" }}>רוצים לתאם את הסדנה?</h2>
            <p style={{ opacity: 0.95, marginTop: 8 }}>מתקשרים ובונים ביחד את החוויה המושלמת</p>
            <a className="btn btn-ghost" style={{ marginTop: 22, fontSize: "1.3rem", padding: "16px 40px" }} href={telHref}>
              📞 {phoneDisplay}
            </a>
          </div>
        </div>
      </section>

      <footer>
        © {new Date().getFullYear()} {brand} · נבנה באהבה 💗
      </footer>

      <a className="phone-float" href={telHref} title="להזמנות">
        📞
      </a>
    </>
  );
}
