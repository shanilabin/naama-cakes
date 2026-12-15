"use client";
import { useEffect } from "react";

// מוסיף הופעה רכה (fade-up) לאלמנטים תוך כדי גלילה — בלי שינוי ב-markup.
// אם JS לא רץ, הכל מוצג רגיל (בטוח).
export default function ScrollReveal() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("reveal-ready");

    const selector =
      ".sec-head, .price-card, .ws-card, .tip, .form-card, .contact-info a, .list-card, .banner, .ws-gallery .g";
    const els = Array.from(document.querySelectorAll(selector));
    els.forEach((el) => {
      el.classList.add("reveal");
      // השהיה מדורגת בתוך אותה שורה/קבוצה
      const sibs = Array.from(el.parentElement?.children || []);
      const i = sibs.indexOf(el);
      el.style.setProperty("--d", (Math.max(0, i) % 6) * 70 + "ms");
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const el = e.target;
            el.classList.add("in");
            io.unobserve(el);
            // אחרי האנימציה — מסירים את המחלקות כדי שהובר יעבוד רגיל
            setTimeout(() => el.classList.remove("reveal", "in"), 1100);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return null;
}
