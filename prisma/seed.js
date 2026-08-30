const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  // ===== קטגוריות גלריה =====
  const categories = [
    { slug: "birthday", name: "יומולדת", emoji: "🎂", sort: 1 },
    { slug: "wedding", name: "חתונות ואירועים", emoji: "💒", sort: 2 },
    { slug: "cupcakes", name: "קאפקייקס", emoji: "🧁", sort: 3 },
    { slug: "kosher", name: "כשר", emoji: "🍮", sort: 4 },
    { slug: "mousse", name: "מוס", emoji: "🍰", sort: 5 },
  ];
  for (const c of categories) {
    await prisma.category.upsert({ where: { slug: c.slug }, update: c, create: c });
  }

  // ===== מחירון =====
  const prices = [
    { emoji: "🎂", name: "עוגת יומולדת", descr: "עוגה מעוצבת אישית לכל גיל", price: "180", unit: "₪ ומעלה", badge: "", sort: 1 },
    { emoji: "💒", name: "עוגת אירוע", descr: "עוגת קומות מרשימה", price: "650", unit: "₪ ומעלה", badge: "הכי מבוקש", sort: 2 },
    { emoji: "🧁", name: "קאפקייקס", descr: "מארז 12 יחידות מעוצבות", price: "120", unit: "₪ למארז", badge: "", sort: 3 },
    { emoji: "🍰", name: "עוגת מוס", descr: "מוס עשיר בטעמים לבחירה", price: "160", unit: "₪ ומעלה", badge: "", sort: 4 },
    { emoji: "🍮", name: "עוגה כשרה", descr: "בהשגחה מלאה לאירועים", price: "200", unit: "₪ ומעלה", badge: "", sort: 5 },
    { emoji: "🎉", name: "שולחן מתוקים", descr: "קנדי בר מלא לאירוע", price: "450", unit: "₪ ומעלה", badge: "מיוחד", sort: 6 },
  ];
  if ((await prisma.price.count()) === 0) {
    for (const p of prices) await prisma.price.create({ data: p });
  }

  // ===== סדנאות =====
  const workshops = [
    {
      slug: "bat-mitzvah",
      name: "סדנת בת מצווה",
      icon: "👑",
      cover: "",
      lessons: "מפגש בודד",
      level: "לכל הגילאים",
      price: "בהתאמה אישית",
      short: "חוויה מתוקה ואישית לבת המצווה וחברותיה — לומדות לזלף ולעצב, עם תבניות בהתאמה אישית לפי הלוגו של החוגגת.",
      intro:
        "סדנת בת מצווה של נעמה יוניק היא לא עוד סדנה — זו חוויה שנתפרת בדיוק סביב החוגגת. נעמה מגיעה אליכם עם כל הציוד, מלמדת את הבנות לזלף וליצור בעבודת יד, ומביאה תבניות שעוצבו במיוחד לפי הלוגו של בת המצווה. כל משתתפת יוצאת עם יצירה משלה — וגם עם התבנית האישית במתנה 🎁.",
      learn: JSON.stringify([
        "טכניקות לזלף בקצפת ובקרם",
        "עבודת גזה ועיצוב בעבודת יד",
        "עיצוב אישי לפי צבעים ותמה",
        "טיפים מקצועיים לסיום מושלם",
      ]),
      includes: JSON.stringify([
        "תבנית בהתאמה אישית לפי הלוגו של בת המצווה",
        "כל הבנות מקבלות את התבנית שלהן במתנה 🎁",
        "כל הציוד והחומרים — נעמה מגיעה אליכם",
        "צילומי זיכרון מהסדנה",
      ]),
      gallery: JSON.stringify([]),
      published: true,
      sort: 1,
    },
    {
      slug: "designed-cakes",
      name: "סדנת עוגות מעוצבות",
      icon: "🎂",
      lessons: "6 מפגשים",
      level: "למתחילות",
      price: "1,200 ₪",
      short: "לומדים מאפס ליצור עוגות מעוצבות: ציפוי חלק, פרחי שוקולד ועיצוב אישי.",
      intro: "סדרת מפגשים שתיקח אתכן מאפס ליצירת עוגות מרשימות — בקצב אישי ובאווירה כיפית.",
      learn: JSON.stringify(["יסודות אפייה ומילוי", "ציפוי חלק ומושלם", "פרחי שוקולד וקישוטים", "עיצוב עוגה שלמה"]),
      includes: JSON.stringify(["כל החומרים והציוד", "חוברת מתכונים אישית", "יצירות להביא הביתה"]),
      gallery: JSON.stringify([]),
      published: true,
      sort: 2,
    },
    {
      slug: "cupcakes",
      name: "סדנת קאפקייקס",
      icon: "🧁",
      lessons: "מפגש בודד",
      level: "3 שעות",
      price: "250 ₪",
      short: "סדנה מתוקה וכיפית — יוצאים עם 12 קאפקייקס מעוצבים בעבודת יד.",
      intro: "סדנה קצרה ומתוקה, מושלמת לימי הולדת, גיבושים ואירועי חברות.",
      learn: JSON.stringify(["הכנת בלילה מושלמת", "לזלף כמו מקצוענים", "קישוט ועיצוב אישי"]),
      includes: JSON.stringify(["12 קאפקייקס לכל משתתפת", "כל החומרים", "מארז להולכה הביתה"]),
      gallery: JSON.stringify([]),
      published: true,
      sort: 3,
    },
  ];
  for (const w of workshops) {
    await prisma.workshop.upsert({ where: { slug: w.slug }, update: {}, create: w });
  }

  // ===== טיפים =====
  const tips = [
    { title: "חמאה בטמפרטורת החדר", body: "תמיד הוציאו את החמאה שעה לפני. חמאה רכה = קרם חלק ואוורירי בלי גושים.", sort: 1 },
    { title: "עוגה ישרה בלי כיפה", body: "עטפו את התבנית ברצועת מגבת רטובה — העוגה תעלה ישר ושטוח.", sort: 2 },
    { title: "ציפוי חלק מושלם", body: "שכבת 'crumb coat' דקה, לקרר 15 דקות, ואז ציפוי סופי.", sort: 3 },
    { title: "צבע מאכל מדויק", body: "תמיד ג'ל, לא נוזלי. טיפה קטנה בכל פעם — קל להוסיף, קשה להוריד.", sort: 4 },
  ];
  if ((await prisma.tip.count()) === 0) {
    for (const t of tips) await prisma.tip.create({ data: t });
  }

  // ===== הגדרות כלליות =====
  const settings = [
    { key: "brandName", value: "נעמה יוניק" },
    { key: "tagline", value: "עוגות וסדנאות בהתאמה אישית" },
    { key: "phone", value: "0527142775" },
    { key: "email", value: "naama.cakes@gmail.com" },
    { key: "heroText", value: "כל יצירה נתפרת בדיוק סביבכם — לפי הצבעים, הסגנון והסיפור שלכם 🌸" },
  ];
  for (const s of settings) {
    await prisma.setting.upsert({ where: { key: s.key }, update: {}, create: s });
  }

  console.log("✅ Seed הושלם");
}

main().finally(() => prisma.$disconnect());
