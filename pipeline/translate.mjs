// Cached Arabic -> English (and English -> Arabic) translator using MyMemory free API + local overrides.
// Persists every translation in data/translation-cache.json so daily runs only translate brand-new items.

import fs from "node:fs";
import path from "node:path";

const CACHE_PATH = path.join(process.cwd(), "data", "translation-cache.json");

export const hasArabic = (s) => /[\u0600-\u06FF]/.test(String(s || ""));

// Crisp manual overrides for well-known Saudi brands & districts so English is 100% accurate
const KNOWN_EN = {
  "إيرالو": "Airalo",
  "الخطوط الجوية القطرية": "Qatar Airways",
  "المطار": "Almatar",
  "ملاذ للتأمين": "Malath Insurance",
  "صيدليات النهدي": "Nahdi Pharmacy",
  "الدانوب": "Danube Supermarket",
  "نباتاتي": "Nabataty",
  "زد": "Zid",
  "فيت نيدز": "FitNeeds",
  "الجمال الراقي": "Al Jamal Al Raqi",
  "أون تايم": "OnTime",
  "دكتور إم": "Dr. M",
  "ويفز": "Waves",
  "نادي ألفا إيليت": "Alpha Elite Gym",
  "كايزو": "Kaizo",
  "فنادق إيواء": "Ewaa Hotels",
  "رايز كافيه": "Rise Café",
  "آيا": "Aya",
  "إيرث كافيه": "Urth Caffé",
  "سان كارلو شكيتي": "San Carlo Cicchetti",
  "هنقرستيشن": "HungerStation",
  "جاهز": "Jahez",
  "كيتا": "Keeta",
  "مرسول": "Mrsool",
  "بلاك نايت": "Black Knight",
  "بيت الشاورما": "Shawarmer / House of Shawarma",
  "ستاربكس": "Starbucks",
  "خطوة جمل": "Camel Step Coffee",
  "إكسير البن": "Elixir Bunn",
  "ساكو": "SACO",
  "بنك الرياض": "Riyad Bank",
  "بنك البلاد": "Bank Albilad",
  "بنك الجزيرة": "Bank AlJazira",
  "مصرف الراجحي": "Al Rajhi Bank",
  "مصرف الإنماء": "Alinma Bank",
  "البنك الأهلي السعودي": "Saudi National Bank (SNB)",
  "البنك السعودي الأول": "Saudi Awwal Bank (SAB)",
  "البنك السعودي الفرنسي": "Banque Saudi Fransi (BSF)",
  "البنك السعودي للاستثمار": "Saudi Investment Bank (SAIB)",
  "البنك العربي الوطني": "Arab National Bank (ANB)",
  "بنك إس تي سي (STC Bank)": "STC Bank",
  "بنك إس تي سي": "STC Bank",
  "فارفيتش": "Farfetch",
  "مهيار": "Mihyar",
  "الفاخرة للخياطة الرجالية": "Al Fakhira Tailoring",
  "إبراهيم القرشي": "Ibrahim Al Qurashi",
  "ستيف مادن": "Steve Madden",
  "سبوتيفاي": "Spotify",
  "غذاء": "Ghithaa",
  "بندة": "Panda",
  "لولو": "LuLu Hypermarket",
  "كارفور": "Carrefour",
  "البيك": "Al Baik",
  "جرين سبوت": "Green Spot",
  "جزيل": "Jazeel",
  "البقشي للمجوهرات": "Al Baqshi Jewelry",
  "مفتاح لتأجير السيارات": "Key Car Rental",
  "في للعطور": "V Perfumes",
  "أنتيفات+": "Antifat+",
  "الجمال الراقي": "Al Jamal Al Raqi",
  "زراعة الاسنان": "Dental Implant Package",
  "تنظيف الأسنان": "Teeth Cleaning & Scaling",
  "تبييض الأسنان": "Teeth Whitening",
  "تقويم الأسنان الشفاف": "Clear Aligners (Orthodontics)",
  "مطعم جريف بن سواد": "Jeraif Bin Suwad Restaurant",
  "مطبخ جريف بن سواد": "Jeraif Bin Suwad Kitchen",
  "مطعم التيسير البخاري": "Al Taysir Bukhari Restaurant",
  "مطعم مكشات البخاري": "Makshat Bukhari Restaurant",
  "مطعم فولو": "Volo Restaurant",
  "مطعم الذواقة": "Al Zawaqa Restaurant",
  "مطاعم الذواقة": "Al Zawaqa Restaurants",
  "مطعم السدة": "Al Saddah Restaurant",
  "مطعم بلطي النيل": "Bolti Al Nile Seafood Restaurant",
  "شواية هت": "Shawayat Hut",
  "حلويات سعد الدين": "Saadeddin Pastry",
  "مطعم عيش وملح البخاري": "Eish w Malh Bukhari Restaurant",
  "دندن": "Dandan Indonesian Restaurant",
  "تشارو مطعم ولاونج": "Charo Restaurant & Lounge",
  "مركز شار لطب الاسنان": "Shar Dental Center",
  "عيادات الدر المنثور": "Al-Durr Al-Manthur Clinics",
  "مجمع الجمان الطبي": "Al Juman Medical Complex",
  "دوبامي كاندي ستور": "Dopame Candy Store",
  "توفي وعسل": "Toffee & Honey",
  "مكسرات أستار": "Astar Nuts",
  "مشغل براون شوجر بيوتي": "Brown Sugar Beauty Salon",
  "صالون أنتي ملكة": "You Are a Queen Salon",
  "صالون لمسة زمانك": "Lamset Zamanak Salon",
  "كراون تاون (مطعم الزهراء)": "Crown Town (Al Zahra Restaurant)",
};

function loadCache() {
  try {
    if (fs.existsSync(CACHE_PATH)) return JSON.parse(fs.readFileSync(CACHE_PATH, "utf8"));
  } catch { /* ignore */ }
  return { ar_en: {}, en_ar: {} };
}

function saveCache(cache) {
  const dir = path.dirname(CACHE_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2), "utf8");
}

// Lightweight Arabic->English fallback phrase cleaner if MyMemory quota hits
function cleanFallback(str) {
  return String(str || "")
    .replace(/^@(?:https?:\/\/[^\s]+)$/i, "")
    .replace(/خصم\s*(\d{1,2})\s*[%٪]/g, "$1% OFF")
    .replace(/ريال|ر\.س/g, "SAR")
    .replace(/بدلاً?\s*من|بدل/g, "instead of")
    .replace(/مجاناً|مجانا/g, "Free")
    .replace(/مطعم|مطاعم/g, "Restaurant")
    .replace(/مطبخ/g, "Kitchen")
    .replace(/كافيه|مقهى/g, "Café")
    .replace(/عيادة|عيادات/g, "Clinic")
    .replace(/صالون|مشغل/g, "Salon")
    .replace(/حي\s+/g, "")
    .replace(/جدة/g, "Jeddah")
    .replace(/عرض|عروض/g, "Offer")
    .replace(/بـ\s*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

async function myMemoryTranslate(text, pair = "ar|en") {
  const q = String(text || "").trim().slice(0, 420);
  if (!q) return q;
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${encodeURIComponent(pair)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
    if (!res.ok) return null;
    const data = await res.json();
    const out = data?.responseData?.translatedText;
    if (!out || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(out)) return null;
    return out.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&amp;/g, "&").replace(/&quot;/g, '"').trim();
  } catch {
    return null;
  }
}

export async function translateOffersAndMerchants(offers, merchants, { maxNewLookups = 180 } = {}) {
  const cache = loadCache();
  cache.ar_en = { ...KNOWN_EN, ...(cache.ar_en || {}) };

  let lookups = 0;
  let quotaHit = false;

  async function arToEn(str) {
    const s = String(str || "").trim();
    if (!s || !hasArabic(s)) return s;
    if (KNOWN_EN[s]) return KNOWN_EN[s];
    if (cache.ar_en[s] && !hasArabic(cache.ar_en[s])) return cache.ar_en[s];
    if (quotaHit || lookups >= maxNewLookups) return cleanFallback(s);

    lookups++;
    const tr = await myMemoryTranslate(s, "ar|en");
    if (tr && !hasArabic(tr)) {
      cache.ar_en[s] = tr;
      return tr;
    }
    if (!tr) quotaHit = true; // stop hitting API if rate-limited/warning
    return cleanFallback(s);
  }

  // Deduplicate unique strings needing translation first (much faster!)
  const uniqueStrings = new Set();
  for (const o of offers) {
    if (hasArabic(o.merchantName)) uniqueStrings.add(o.merchantName);
    if (hasArabic(o.titleEn)) uniqueStrings.add(o.titleEn);
  }
  for (const m of merchants) {
    if (hasArabic(m.nameEn)) uniqueStrings.add(m.nameEn);
  }

  const todo = [...uniqueStrings].filter((s) => !KNOWN_EN[s] && !(cache.ar_en[s] && !hasArabic(cache.ar_en[s])));
  console.log(`[Translator] Unique Arabic strings to translate: ${uniqueStrings.size} (${todo.length} new lookups needed, rest cached/known)`);

  // Translate in small polite concurrency of 3
  let i = 0;
  async function worker() {
    while (i < todo.length && !quotaHit && lookups < maxNewLookups) {
      const s = todo[i++];
      await arToEn(s);
    }
  }
  await Promise.all([worker(), worker(), worker()]);

  // Apply cached/translated English values cleanly across all offers & merchants
  const resolve = (s) => {
    const k = String(s || "").trim();
    if (!k || !hasArabic(k)) return k;
    return KNOWN_EN[k] || cache.ar_en[k] || cleanFallback(k);
  };

  for (const o of offers) {
    if (hasArabic(o.merchantName)) {
      if (!o.merchantNameAr || !hasArabic(o.merchantNameAr)) o.merchantNameAr = o.merchantName;
      o.merchantName = resolve(o.merchantName);
    }
    if (hasArabic(o.titleEn)) {
      if (!o.titleAr || !hasArabic(o.titleAr)) o.titleAr = o.titleEn;
      o.titleEn = resolve(o.titleEn);
    }
  }
  for (const m of merchants) {
    if (hasArabic(m.nameEn)) {
      if (!m.nameAr || !hasArabic(m.nameAr)) m.nameAr = m.nameEn;
      m.nameEn = resolve(m.nameEn);
    }
  }

  saveCache(cache);
  const remainingArTitle = offers.filter((o) => hasArabic(o.titleEn)).length;
  const remainingArMerch = offers.filter((o) => hasArabic(o.merchantName)).length;
  console.log(`[Translator] Done (lookups=${lookups}, quotaHit=${quotaHit}). Remaining Arabic in EN -> titles=${remainingArTitle}, merchants=${remainingArMerch}`);
  return { lookups, quotaHit, remainingArTitle, remainingArMerch };
}
