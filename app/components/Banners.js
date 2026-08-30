"use client";
import { useState } from "react";
import Link from "next/link";

export default function Banners({ banners }) {
  // סגירה זמנית בלבד — ברענון הדף הפרסומת חוזרת
  const [closed, setClosed] = useState({});

  function close(id, e) {
    e.preventDefault();
    e.stopPropagation();
    setClosed((prev) => ({ ...prev, [id]: 1 }));
  }

  const visible = banners.filter((b) => !closed[b.id]);
  if (visible.length === 0) return null;

  return (
    <section className="banners">
      {visible.map((b) => {
        const inner = (
          <>
            <button className="b-close" onClick={(e) => close(b.id, e)} aria-label="סגירת פרסומת" title="סגירה">
              ✕
            </button>
            <img src={b.image} alt={b.title || "פרסומת"} />
            {(b.title || b.href) && (
              <div className="b-veil">
                {b.title && <div className="b-title">{b.title}</div>}
                {b.href && <span className="b-btn">{b.buttonText || "לפרטים"} ←</span>}
              </div>
            )}
          </>
        );
        return b.href ? (
          <Link href={b.href} className="banner" key={b.id}>
            {inner}
          </Link>
        ) : (
          <div className="banner" key={b.id}>
            {inner}
          </div>
        );
      })}
    </section>
  );
}
