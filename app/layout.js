import { Heebo, Frank_Ruhl_Libre } from "next/font/google";
import "./globals.css";
import ScrollReveal from "./components/ScrollReveal";

const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  weight: ["300", "400", "500", "600", "700", "900"],
  variable: "--font-heebo",
});

// פונט תצוגה סריפ אלגנטי (תומך עברית) — לכותרות ולמותג
const frank = Frank_Ruhl_Libre({
  subsets: ["hebrew", "latin"],
  weight: ["400", "500", "700", "900"],
  variable: "--font-frank",
});

export const metadata = {
  title: "נעמה | קסמים מתוקים · עוגות וסדנאות בהתאמה אישית",
  description:
    "נעמה קסמים מתוקים — עוגות מעוצבות וסדנאות בעיצוב בלעדי. סדנת בת מצווה, עוגות אירועים ועוד. להזמנות: 052-7142775",
};

export default function RootLayout({ children }) {
  return (
    <html lang="he" dir="rtl" className={`${heebo.variable} ${frank.variable}`}>
      <body>{children}<ScrollReveal /></body>
    </html>
  );
}
