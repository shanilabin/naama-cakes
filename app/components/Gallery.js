"use client";
import { useState, useEffect } from "react";
import Image from "next/image";

export default function Gallery({ categories, photos }) {
  const [active, setActive] = useState("all");
  const [idx, setIdx] = useState(null); // index into filtered, or null

  const filtered = photos.filter((p) => active === "all" || p.categorySlug === active);
  const cats = [{ slug: "all", name: "הכל" }, ...categories];
  const current = idx !== null ? filtered[idx] : null;

  // תבנית קולאז' אוטומטית — מתחברת מושלם ל-4 עמודות (בלוק 4x3 חוזר, בלי חורים).
  // תמונה שסומנה "גדול"/"קטן" בניהול מכבדת את הבחירה; השאר מקבלות גודל מהתבנית.
  const PATTERN = ["big", "tall", "tall", "wide", "small", "small"];
  const sizeFor = (p, i) => (["big", "small"].includes(p.size) ? p.size : PATTERN[i % PATTERN.length]);

  const go = (d) => setIdx((i) => (i === null ? i : (i + d + filtered.length) % filtered.length));
  const close = () => setIdx(null);

  // ניווט במקלדת: חיצים + Esc
  useEffect(() => {
    if (idx === null) return;
    const onKey = (e) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") go(1);   // קדימה (RTL)
      else if (e.key === "ArrowRight") go(-1);  // אחורה
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, filtered.length]);

  return (
    <>
      <div className="filters">
        {cats.map((c) => (
          <button
            key={c.slug}
            className={"chip" + (active === c.slug ? " active" : "")}
            onClick={() => setActive(c.slug)}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="gallery">
        {filtered.length === 0 && (
          <div className="empty-note">
            עדיין לא הועלו תמונות לקטגוריה הזו 🌸<br />
            אפשר להעלות תמונות דרך הניהול.
          </div>
        )}
        {filtered.map((p, i) => (
          <div key={p.id} className={"card-img " + sizeFor(p, i)} onClick={() => setIdx(i)}>
            <span className="tag-c">{p.categoryName}</span>
            {p.url ? (
              <Image
                src={p.url}
                alt={p.title || p.categoryName}
                fill
                sizes="(max-width:820px) 50vw, 33vw"
                style={{ objectFit: "cover" }}
              />
            ) : (
              <div className="ph">
                <span>🎂</span>
              </div>
            )}
            {p.title && (
              <div className="veil">
                <span className="t">{p.title}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {current && (
        <div className="lb" onClick={close}>
          <span className="close" onClick={close}>✕</span>

          {filtered.length > 1 && (
            <>
              <button className="lb-arrow right" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="הקודם">›</button>
              <button className="lb-arrow left" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="הבא">‹</button>
            </>
          )}

          <div className="lb-inner" onClick={(e) => e.stopPropagation()}>
            {current.url ? (
              <img src={current.url} alt={current.title} />
            ) : (
              <div className="ph-big">🎂</div>
            )}
            {current.title && <h3>{current.title}</h3>}
          </div>

          {filtered.length > 1 && (
            <div className="lb-count" onClick={(e) => e.stopPropagation()}>
              {idx + 1} / {filtered.length}
            </div>
          )}
        </div>
      )}
    </>
  );
}
