"use client";
import { useState } from "react";
import Image from "next/image";

export default function Gallery({ categories, photos }) {
  const [active, setActive] = useState("all");
  const [lightbox, setLightbox] = useState(null);

  const filtered = photos.filter((p) => active === "all" || p.categorySlug === active);
  const cats = [{ slug: "all", name: "הכל" }, ...categories];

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
        {filtered.map((p) => (
          <div
            key={p.id}
            className={"card-img " + (p.size || "")}
            onClick={() => setLightbox(p)}
          >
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

      {lightbox && (
        <div className="lb" onClick={() => setLightbox(null)}>
          <span className="close">✕</span>
          <div className="lb-inner" onClick={(e) => e.stopPropagation()}>
            {lightbox.url ? (
              <img src={lightbox.url} alt={lightbox.title} />
            ) : (
              <div className="ph-big">🎂</div>
            )}
            {lightbox.title && <h3>{lightbox.title}</h3>}
          </div>
        </div>
      )}
    </>
  );
}
