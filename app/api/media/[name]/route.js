import { readFile } from "fs/promises";
import path from "path";

const TYPES = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  svg: "image/svg+xml",
};

// מגיש תמונות שהועלו מתוך תיקיית uploads/ (מחוץ ל-public)
export async function GET(req, { params }) {
  const { name } = await params;
  const safe = path.basename(name); // מונע מעבר לתיקיות אחרות
  try {
    const data = await readFile(path.join(process.cwd(), "uploads", safe));
    const ext = safe.split(".").pop().toLowerCase();
    return new Response(data, {
      headers: {
        "Content-Type": TYPES[ext] || "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
