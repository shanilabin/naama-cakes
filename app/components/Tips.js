"use client";
import { useState, useEffect } from "react";

export default function Tips({ tips }) {
  const [likes, setLikes] = useState(() => Object.fromEntries(tips.map((t) => [t.id, t.likes])));
  const [liked, setLiked] = useState({});

  useEffect(() => {
    try {
      setLiked(JSON.parse(localStorage.getItem("naama_liked") || "{}"));
    } catch {}
  }, []);

  async function toggle(id) {
    const isLiked = !!liked[id];
    const delta = isLiked ? -1 : 1;
    // עדכון אופטימי
    setLikes((p) => ({ ...p, [id]: Math.max(0, (p[id] || 0) + delta) }));
    const nextLiked = { ...liked };
    if (isLiked) delete nextLiked[id];
    else nextLiked[id] = 1;
    setLiked(nextLiked);
    localStorage.setItem("naama_liked", JSON.stringify(nextLiked));
    try {
      const res = await fetch(`/api/tips/${id}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delta }),
      });
      const data = await res.json();
      if (typeof data.likes === "number") setLikes((p) => ({ ...p, [id]: data.likes }));
    } catch {}
  }

  return (
    <div className="tips-grid">
      {tips.map((t, i) => (
        <div className="tip" key={t.id}>
          <div className="num">{String(i + 1).padStart(2, "0")}</div>
          <h3>{t.title}</h3>
          <p>{t.body}</p>
          <button className={"like" + (liked[t.id] ? " liked" : "")} onClick={() => toggle(t.id)}>
            <span>{liked[t.id] ? "❤️" : "🤍"}</span>
            <span>{likes[t.id] ?? 0}</span>
          </button>
        </div>
      ))}
    </div>
  );
}
