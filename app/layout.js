import { Heebo } from "next/font/google";
import "./globals.css";

const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  weight: ["300", "400", "500", "700", "900"],
  variable: "--font-heebo",
});

export const metadata = {
  title: "נעמה יוניק · עוגות וסדנאות בהתאמה אישית",
  description:
    "נעמה יוניק — עוגות מעוצבות וסדנאות בהתאמה אישית. סדנת בת מצווה, עוגות אירועים ועוד. להזמנות: 052-7142775",
};

export default function RootLayout({ children }) {
  return (
    <html lang="he" dir="rtl" className={heebo.variable}>
      <body>{children}</body>
    </html>
  );
}
