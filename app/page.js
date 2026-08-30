import Link from "next/link";
import { getSiteData } from "@/lib/getSiteData";
import Gallery from "./components/Gallery";
import Banners from "./components/Banners";
import Tips from "./components/Tips";
import ContactForms from "./components/ContactForms";

export const dynamic = "force-dynamic"; // תמיד תוכן עדכני מה-DB

export default async function Home() {
  const { settings, categories, photos, prices, workshops, tips, banners } = await getSiteData();
  const brand = settings.brandName || "נעמה | קסמים מתוקים";
  const tagline = settings.tagline || "עוגות ועוגיות בעיצוב בלעדי · אפשרויות ללא גבולות";
  const phone = settings.phone || "0527142775";
  const email = settings.email || "";
  const heroText = settings.heroText || "";
  const logo = settings.logo || "";
  const logoRound = settings.logoRound || "";
  const telHref = "tel:" + phone.replace(/[^0-9+]/g, "");
  const phoneDisplay = phone.length === 10 ? `${phone.slice(0, 3)}-${phone.slice(3)}` : phone;

  return (
    <>
      {/* NAV */}
      <header className="nav">
        <div className="wrap nav-inner">
          <Link href="/" className="brand">
            {logoRound ? (
              <img className="logo-round" src={logoRound} alt={brand} />
            ) : (
              <span className="logo">🎂</span>
            )}{" "}
            {brand}
          </Link>
          <nav className="menu">
            <a href="#gallery">גלריה</a>
            <a href="#prices">מחירים</a>
            <a href="#workshops">סדנאות</a>
            <a href="#tips">טיפים</a>
            <a href="#contact">צור קשר</a>
          </nav>
        </div>
      </header>

      {/* HERO */}
      <section className="hero" id="top">
        <div className="wrap inner">
          {logo ? (
            <img className="hero-logo-img" src={logo} alt={brand} />
          ) : (
            <>
              <div className="hero-logo">🎂</div>
              <h1>{brand}</h1>
              <div className="tag">{tagline}</div>
            </>
          )}
          {heroText && <p className="sub">{heroText}</p>}
          <div className="cta-row">
            <a className="btn btn-primary" href={telHref}>
              📞 להזמנות: {phoneDisplay}
            </a>
            <a className="btn btn-ghost" href="#workshops">
              ✨ לסדנאות
            </a>
          </div>
        </div>
      </section>

      {/* BANNERS / פרסומות */}
      <Banners banners={banners} />

      {/* GALLERY */}
      <section className="block alt" id="gallery">
        <div className="wrap">
          <div className="sec-head">
            <div className="kicker">Gallery</div>
            <h2>הגלריה שלנו</h2>
            <p>הצצה ליצירות — סננו לפי קטגוריה</p>
          </div>
          <Gallery categories={categories} photos={photos} />
        </div>
      </section>

      {/* PRICES */}
      <section className="block" id="prices">
        <div className="wrap">
          <div className="sec-head">
            <div className="kicker">Prices</div>
            <h2>מחירון</h2>
            <p>מחירי בסיס להתרשמות — המחיר הסופי בהתאמה אישית</p>
          </div>
          <div className="price-grid">
            {prices.map((p) => (
              <div className="price-card" key={p.id}>
                {p.badge && <span className="badge">{p.badge}</span>}
                <div className="emoji">{p.emoji}</div>
                <h3>{p.name}</h3>
                <div className="desc">{p.descr}</div>
                <div className="price">
                  {p.price} <small>{p.unit}</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WORKSHOPS */}
      <section className="block alt" id="workshops">
        <div className="wrap">
          <div className="sec-head">
            <div className="kicker">Workshops</div>
            <h2>סדנאות בהתאמה אישית</h2>
            <p>כל סדנה נתפרת סביבכם — בואו ללמוד וליצור עם נעמה 💕</p>
          </div>
          <div className="ws-grid">
            {workshops.map((w) => (
              <Link href={`/workshops/${w.slug}`} className="ws-card" key={w.id}>
                <div className="ws-cover">
                  {w.cover ? <img src={w.cover} alt={w.name} /> : <span>{w.icon}</span>}
                </div>
                <div className="ws-body">
                  <h3>{w.name}</h3>
                  <div className="ws-meta">
                    {w.lessons && <span>• {w.lessons}</span>}
                    {w.level && <span>• {w.level}</span>}
                  </div>
                  <p>{w.short}</p>
                  <div className="ws-foot">
                    <span className="ws-price">{w.price}</span>
                    <span className="btn btn-primary btn-sm">לפרטים ←</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* TIPS */}
      <section className="block" id="tips">
        <div className="wrap">
          <div className="sec-head">
            <div className="kicker">Tips</div>
            <h2>טיפים מהמטבח</h2>
            <p>הטריקים הקטנים שעושים את ההבדל — אהבתם? תנו לייק ❤️</p>
          </div>
          <Tips tips={tips} />
        </div>
      </section>

      {/* CONTACT */}
      <section className="block alt" id="contact">
        <div className="wrap">
          <div className="sec-head">
            <div className="kicker">Contact</div>
            <h2>רוצים להזמין?</h2>
            <p>נשמח לשמוע מכם — טלפון, מייל או השארת פרטים כאן</p>
          </div>
          <ContactForms phone={phone} email={email} />
        </div>
      </section>

      <footer>
        © {new Date().getFullYear()} {brand} · עוגות וסדנאות בהתאמה אישית · נבנה באהבה 💗
      </footer>

      <a className="phone-float" href={telHref} title="להזמנות">
        📞
      </a>
    </>
  );
}
