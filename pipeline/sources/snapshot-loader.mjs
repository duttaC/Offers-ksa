// Clean parser for Agent Reach snapshots (data/snapshots/*.txt)
// Strict data-hygiene fixes:
//   - JCCI skips discount-only subheadings ("30 OFF", "30 Discount") as merchants
//   - Social parser only derives discount % from paired prices with explicit comparison keywords
//     ("بدلاً من", "بدل", "instead of", "was") — never fake min/max across two different dishes!

import fs from "node:fs";
import path from "node:path";
import { CONFIG, slugify } from "../config.mjs";

const ARABIC_DIGITS = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9", "٬": "", "،": "," };

function todayAst() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" }).format(new Date());
}
const AR_MONTHS = {
  "يناير": "01", "فبراير": "02", "مارس": "03", "أبريل": "04", "ابريل": "04",
  "مايو": "05", "يونيو": "06", "يوليو": "07", "أغسطس": "08", "اغسطس": "08",
  "سبتمبر": "09", "أكتوبر": "10", "اكتوبر": "10", "نوفمبر": "11", "ديسمبر": "12",
};
const EN_MONTHS = {
  jan: "01", january: "01", feb: "02", february: "02", mar: "03", march: "03",
  apr: "04", april: "04", may: "05", jun: "06", june: "06", jul: "07", july: "07",
  aug: "08", august: "08", sep: "09", sept: "09", september: "09", oct: "10", october: "10",
  nov: "11", november: "11", dec: "12", december: "12",
};

function normDigits(s = "") {
  return String(s)
    .replace(/[٠-٩٬]/g, (c) => ARABIC_DIGITS[c] ?? c)
    .replace(/(\d)[،,](\d{1,2})(?!\d)/g, "$1.$2");
}
function parseArabicDate(t = "") {
  const m = normDigits(t).match(/(\d{1,2})\s+(يناير|فبراير|مارس|أبريل|ابريل|مايو|يونيو|يوليو|أغسطس|اغسطس|سبتمبر|أكتوبر|اكتوبر|نوفمبر|ديسمبر)\s+(202[5-9])/);
  return m ? `${m[3]}-${AR_MONTHS[m[2]]}-${m[1].padStart(2, "0")}` : null;
}
function parseDmyDate(t = "") {
  const m = normDigits(t).match(/(\d{1,2})\/(\d{1,2})\/(202[4-9])/);
  return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : null;
}
function parseEnDate(t = "") {
  const m = String(t).match(/(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\s+(202[5-9])/i);
  return m ? `${m[3]}-${EN_MONTHS[m[2].toLowerCase()]}-${m[1].padStart(2, "0")}` : null;
}

const DISTRICT_PATTERNS = [
  ["Obhur North", "أبحر الشمالية", /obhur\s*north|أبحر الشمالية/i],
  ["Obhur South", "أبحر الجنوبية", /obhur|أبحر/i],
  ["Al Shatie (Corniche)", "الشاطئ (الكورنيش)", /shatie|corniche|waterfront|الشاطئ|الكورنيش/i],
  ["Al Muhammadiyyah", "المحمدية", /muhammadi|المحمدية/i],
  ["Al Naeem", "النعيم", /naeem|النعيم/i],
  ["Al Marwah", "المروة", /marwah|المروة/i],
  ["Al Zahra", "الزهراء", /al[\s-]?zahra|الزهراء/i],
  ["Al Salamah", "السلامة", /salamah|السلامة/i],
  ["Al Khalidiyah", "الخالدية", /khalidiy|الخالدية|jeddah walk/i],
  ["Al Rawdah", "الروضة", /rawdah|الروضة/i],
  ["Al Andalus (Tahlia)", "الأندلس (التحلية)", /andalus|tahlia|الأندلس|التحلية/i],
  ["Al Hamra", "الحمراء", /hamra|الحمراء/i],
  ["Al Aziziyah", "العزيزية", /aziziyah|العزيزية/i],
  ["Al Bawadi", "البوادي", /bawadi|البوادي/i],
  ["Al Balad", "البلد", /balad|البلد/i],
  ["Al Hamdaniyah", "الحمدانية", /hamdaniy|الحمدانية/i],
  ["Al Safa", "الصفا", /al[\s-]?safa|حي الصفا|بالصفا|الصفا/i],
  ["Al Naseem", "النسيم", /naseem|النسيم/i],
  ["Al Taysir", "التيسير", /taysir|التيسير/i],
  ["Al Wafa", "الوفاء", /wafa|الوفاء/i],
  ["Al Rehab", "الرحاب", /rehab|الرحاب/i],
  ["Mushrifah", "مشرفة", /mushrif|مشرفة/i],
  ["Hira", "حي حراء", /hira|حراء/i],
];

function detectDistrict(text = "") {
  for (const [name, nameAr, rx] of DISTRICT_PATTERNS) if (rx.test(text)) return { name, nameAr };
  return { name: "Jeddah (Citywide)", nameAr: "جدة (عدة فروع)" };
}

function classify(text = "") {
  const s = text.toLowerCase();
  if (/\bdental\b|teeth|tooth|orthodont|aligner|veneer|implant|panoram|scaling|whiten|زراعة|تبييض|أسنان|اسنان|تقويم|تنظيف الأسنان|بانوراما|فينير|هوليوود/i.test(s)) return { vertical: "service", cat: "Dental Clinics" };
  if (/laser|skin|derma|hydra|botox|filler|prp|peel|facial|glow|ليزر|بشرة|جلدية|هيدرافيشل|فيلر|بوتوكس|نضارة/i.test(s)) return { vertical: "service", cat: "Laser & Skin" };
  if (/salon|spa|massage|hammam|moroccan bath|haircut|blow.?dry|scalp|manicure|pedicure|nail|bridal|eyebrow|lash|makeup|صالون|سبا|مساج|مشغل|بدكير|منكير|حمام مغربي|شعر|استشوار|تزيين نسائي|قص شعر/i.test(s)) return { vertical: "service", cat: "Salons & Spa" };
  if (/hospital|clinic|medical|lab|blood test|checkup|pharmacy|nahdi|physio|optica|glasses|sunglass|eyewa|مستشفى|عيادة|عيادات|مختبر|تحاليل|صيدلي|النهدي|بصريات|نظارات|آيوا|طبي/i.test(s)) return { vertical: "service", cat: "Clinics & Pharmacies" };
  if (/gym|fitness|sport|club|padel|yoga|pilates|swim|pool|workout|نادي|رياضي|لياقة|جيم|بادل|سباحة/i.test(s)) return { vertical: "service", cat: "Gyms & Fitness" };
  if (/\bcar\b|\bcars\b|car wash|car rental|oil change|key car|tires?|tint|detailing|motor insurance|automotive|سيارة|سيارات|غسيل سيارات|تغيير الزيت|تلميع|تأجير السيارات|تأمين المركبات|بنشر/i.test(s)) return { vertical: "service", cat: "Automotive" };
  if (/hungerstation|jahez|keeta|mrsool|هنقرستيشن|جاهز|كيتا|مرسول/i.test(s)) return { vertical: "food", cat: "Food Delivery" };
  if (/supermarket|grocery|hypermarket|danube|panda|lulu|carrefour|nuts|dates|candy|jelly|toffee|الدانوب|بندة|لولو|كارفور|سوبرماركت|مقاضي|تمور|مكسرات|جلي/i.test(s)) return { vertical: "food", cat: "Groceries & Snacks" };
  if (/bakery|pastry|dessert|cake|crepe|croissant|sweet|chocolate|ice cream|donuts?|cookies?|مخبز|مخبوزات|حلويات|حلا|كيك|كريب|آيس كريم|كوكيز/i.test(s)) return { vertical: "food", cat: "Bakery & Desserts" };
  if (/\bcaf[eé]\b|\bcaffe\b|\bcoffee\b|espresso|latte|matcha|starbucks|urth|costa|wacafe|sulalat|elixir bunn|camel step|كافيه|مقهى|قهوة|لاتيه|ماتشا|ستاربكس/i.test(s)) return { vertical: "food", cat: "Cafés & Coffee" };
  if (/restaurant|burger|pizza|pasta|italian|seafood|fish|shrimp|grill|shawarma|broast|chicken|mandi|bukhari|kabli|biryani|indian|steak|sushi|buffet|breakfast|lunch|dinner|brunch|meal|feast|lounge|مطعم|مطاعم|مطبخ|برجر|بيتزا|باستا|سمك|بحري|جمبري|مشوي|مشويات|شاورما|بروست|دجاج|شواية|مندي|بخاري|كابلي|مظبي|برياني|هندي|بوفيه|فطور|غداء|عشاء|وجبة|حاشي|لاونج/i.test(s)) return { vertical: "food", cat: "Restaurants" };
  if (/hotel|flight|airline|travel|resort|stay|qatar airways|flynas|saudia|almatar|فندق|فنادق|طيران|سفر|إقامة|رحلات|منتجع/i.test(s)) return { vertical: "service", cat: "Travel & Hotels" };
  if (/fashion|dress|abaya|thobe|tailor|shoe|jewelry|bag|perfume|oud|fragrance|أزياء|ملابس|فساتين|عباي|ثوب|مجوهرات|أحذية|عطر|عطور|عود/i.test(s)) return { vertical: "service", cat: "Fashion & Perfumes" };
  if (/electronics|phone|esim|telecom|oven|washer|split|\bac\b|air condition|home|furniture|saco|ikea|إلكترون|جوال|مكيف|فرن|غسالة|أثاث|منزل|ساكو|أجهزة/i.test(s)) return { vertical: "service", cat: "Electronics & Home" };
  if (/cinema|movie|event|ticket|park|kids|equestrian|bowling|entertainment|course|training|ترفيه|فعاليات|سينما|أطفال|فروسية|تدريب/i.test(s)) return { vertical: "service", cat: "Events, Kids & Education" };
  if (/insurance|bank|card|cashback|wallet|تأمين|بنك|بطاقة|بطاقات|كاش باك/i.test(s)) return { vertical: "service", cat: "Banking & Cards" };
  return { vertical: "service", cat: "Home & Lifestyle" };
}

function strictPriceAndDiscount(text = "") {
  const s = normDigits(text);
  const pct = s.match(/(?:خصم|توفير|وفّر|up to|discount|save)?\s*(\d{1,2})\s*[%٪]/i);
  let discountPercent = pct && Number(pct[1]) >= 5 && Number(pct[1]) <= 90 ? Number(pct[1]) : null;

  // REQUIRE explicit currency keyword next to number — NEVER treat "15 people" or "nn14mm05" as SAR!
  const firstPrice = s.match(/(?:SAR|SR|S\.R|﷼|ريال|ر\.س)\s*([\d,]+(?:\.\d{1,2})?)|([\d,]+(?:\.\d{1,2})?)\s*(?:SAR|SR|S\.R|﷼|ريال|ر\.س)/i);
  const rawFirst = firstPrice ? Number(String(firstPrice[1] || firstPrice[2]).replace(/,/g, "")) : null;
  let finalOfferPrice = rawFirst && rawFirst >= 5 && rawFirst <= 20000 ? rawFirst : null;
  let originalPriceSar = null;

  const explicitPair = s.match(/([\d,]+(?:\.\d{1,2})?)\s*(?:ريال|ر\.س|SAR|SR|﷼)\s*(?:بدلاً?\s*من|بدل|instead\s*of|was)\s*([\d,]+(?:\.\d{1,2})?)/i);
  if (explicitPair) {
    const a = Number(explicitPair[1].replace(/,/g, ""));
    const b = Number(explicitPair[2].replace(/,/g, ""));
    if (b > a && b / a <= 8 && a >= 5) {
      finalOfferPrice = a;
      originalPriceSar = b;
      if (!discountPercent) discountPercent = Math.round((1 - a / b) * 100);
    }
  }
  const offerType = /1\s*\+\s*1|عليك.*وعلينا|كاش.*ببلاش|buy\s*1\s*get\s*1|اشتر.*واحصل/i.test(s)
    ? "bogo"
    : discountPercent
    ? "percentage_off"
    : finalOfferPrice
    ? "fixed_price"
    : "bundle_meal";
  const priceTier = finalOfferPrice == null ? 0 : finalOfferPrice < 35 ? 1 : finalOfferPrice <= 100 ? 2 : finalOfferPrice <= 300 ? 3 : 4;
  return { offerPriceSar: finalOfferPrice, originalPriceSar, discountPercent, offerType, priceTier };
}

const PALETTES = [
  ["#0E7C7B", "#084D4C"],
  ["#1E293B", "#0F172A"],
  ["#7C2D12", "#431407"],
  ["#065F46", "#064E3B"],
  ["#4C1D95", "#2E1065"],
  ["#9F1239", "#4C0519"],
];

function parseJcciClean(text, url) {
  const offers = [], merchants = [];
  const start = text.indexOf("## Jeddah Roznamah");
  if (start < 0) return { offers, merchants };
  const blocks = text.slice(start).split(/###\s+/).slice(1);
  const SKIP = /^(Jeddah Chamber|Location|Contact Us|Cookie|Manage Preferences|Up to|Discount|Enjoy|Offers|Active|All Ads|Added Value|Subscriber|Programs|News|Circulars|My Orders|About|Board|Work with|The City|Necessary|Functional|Analytics|Marketing|We use cookies|\d+\s*(%|off|discount)|.*\b(off|discount)\b$)/i;

  for (let i = 0; i < blocks.length; i++) {
    const raw = blocks[i];
    const title = raw.split(/\n/)[0]?.replace(/[^\w\s&'.–\-\u0600-\u06FF]/g, "").trim();
    if (!title || title.length < 3 || title.length > 72 || SKIP.test(title)) continue;
    const next = blocks[i + 1] || "";
    const isNextSub = /^\s*(?:up to\s*)?\d+\s*%?\s*(?:off|discount)?/i.test(next);
    const combined = `${raw}\n${isNextSub ? next : ""}`;
    if (!/(%|discount|off|offer|coupon|sar)/i.test(combined)) continue;

    const prev = blocks[i - 1] || "";
    const imgs = [...prev.matchAll(/!\[Image[^\]]*\]\((https:\/\/www\.jcci\.org\.sa\/documents\/44210\/0\/[^)\s]+)\)/g)].map((m) => m[1]);
    const imageUrl = imgs.length ? imgs[imgs.length - 1] : null;
    const range = combined.match(/(\d{1,2}\/\d{1,2}\/202[4-9])[\s\S]{0,40}?to[\s\S]{0,40}?(\d{1,2}\/\d{1,2}\/202[4-9])/i);
    const singleTo = combined.match(/to\s*\n*\s*(\d{1,2}\/\d{1,2}\/202[4-9])/i);
    const startAt = range ? parseDmyDate(range[1]) : null;
    const endAt = range ? parseDmyDate(range[2]) : singleTo ? parseDmyDate(singleTo[1]) : null;

    const clean = combined.replace(/!\[[^\]]*\]\([^)]+\)/g, " ").replace(/\[Offer Details[^\]]*\]\([^)]+\)/gi, " ").replace(/https?:\/\/\S+/g, " ").replace(/\s+/g, " ").trim();
    const { offerPriceSar, originalPriceSar, discountPercent, offerType, priceTier } = strictPriceAndDiscount(clean);
    if (!discountPercent && !offerPriceSar) continue;

    const { vertical, cat } = classify(`${title} ${clean}`);
    const dist = detectDistrict(clean);
    const merchantId = `jcci-${slugify(title)}`;
    const dObj = CONFIG.districts.find((d) => d.name === dist.name) || CONFIG.districts[9];
    const [accentA, accentB] = PALETTES[i % PALETTES.length];
    const headline = discountPercent ? `${discountPercent}% OFF at ${title}` : `${title} — ${offerPriceSar} SAR`;

    merchants.push({
      id: merchantId, slug: slugify(title), nameEn: title, nameAr: title, vertical, primaryType: cat,
      cuisines: vertical === "food" ? [cat] : [], serviceTypes: vertical === "service" ? [cat] : [],
      priceTier, rating: null, reviewCount: 0, district: dist.name, districtAr: dist.nameAr,
      address: `${dist.name}, Jeddah`, lat: dObj.lat, lng: dObj.lng, website: url, socials: {},
      directorySource: "jeddah_chamber", lastSyncedAt: new Date().toISOString(),
    });
    offers.push({
      id: `jcci-${slugify(title)}-${i}`, merchantId, merchantName: title, merchantNameAr: title,
      vertical, categoryTag: cat, priceTier, district: dist.name, districtAr: dist.nameAr,
      titleEn: headline, titleAr: headline, offerType, offerPriceSar, originalPriceSar, discountPercent,
      couponCode: null, startAt, endAt, datePrecision: endAt ? "exact" : "ongoing_ttl",
      validityNotes: `Official Jeddah Chamber member offer · ${clean.slice(0, 120)}`,
      fulfillment: ["in_branch"], status: endAt && endAt < todayAst() ? "expired" : "active",
      confidenceScore: 0.95, evidenceQuote: clean.slice(0, 180), extractionEngine: "jcci-official-parser",
      imageUrl, sources: [{ platform: "jcci", url, label: "Jeddah Chamber" }],
      dataOrigin: "live_pipeline", accentA, accentB, discoveredAt: new Date().toISOString(),
    });
  }
  return { offers, merchants };
}

function parseSocialSnapshotFile(filePath, platform) {
  if (!fs.existsSync(filePath)) return { offers: [], merchants: [], handles: [] };
  const raw = fs.readFileSync(filePath, "utf8");
  const idx = raw.indexOf("{");
  if (idx < 0) return { offers: [], merchants: [], handles: [] };
  let parsed;
  try { parsed = JSON.parse(raw.slice(idx)); } catch { return { offers: [], merchants: [], handles: [] }; }
  if (!parsed.ok || !Array.isArray(parsed.items)) return { offers: [], merchants: [], handles: [] };

  if (platform === "jcci") {
    return { ...parseJcciClean(parsed.items[0]?.text || "", parsed.items[0]?.url || "https://www.jcci.org.sa"), handles: [] };
  }

  const offers = [], merchants = [], handles = [];
  parsed.items.forEach((item, ii) => {
    const text = normDigits(item.text || "");
    const url = item.url || "";
    if (!text || /Performing security verification|Just a moment/i.test(text)) return;

    const urlHandle = url.match(/\/@([a-zA-Z0-9._-]{2,35})/)?.[1] || url.match(/ergauge\.com\/instagram\/([a-zA-Z0-9._-]{2,35})/)?.[1] || null;
    if (urlHandle) handles.push({ platform, handle: urlHandle, discoveredFrom: url });
    for (const m of text.matchAll(/@([a-zA-Z0-9._]{3,30})/g)) {
      const h = m[1].replace(/[.,)]+$/, "");
      if (!/^(tiktok|instagram|snapchat|gmail|hotmail|timeout)/i.test(h)) {
        handles.push({ platform: platform === "snapchat" ? "snapchat" : platform === "tiktok" ? "tiktok" : "instagram", handle: h, discoveredFrom: url });
      }
    }

    let segs = [text];
    if (/Video details for /i.test(text)) segs = text.split(/Video details for /i).slice(1);
    else if (url.includes("tokgauge.com")) segs = text.split(/\b\d+(?:\.\d+)?[KM]?\s+\d+:\d{2}/i).slice(1);
    else if (url.includes("tiktok.com/discover")) segs = text.split(/\n{2,}/).filter((s) => s.length > 35);
    else if (/\n#####\s+/.test(text)) segs = text.split(/\n#####\s+/).slice(1);
    else if (/\n##\s+/.test(text)) segs = text.split(/\n##\s+/).slice(1);

    segs.forEach((rawSeg, si) => {
      const seg = rawSeg.replace(/\s+/g, " ").trim();
      if (seg.length < 24 || /^(contact|privacy|cookie|frequently asked|follow us|الخلاصة محسوبة|المعارض والفعاليات|Jeddah Roznamah)/i.test(seg)) return;
      if (!/(خصم|عرض|عروض|تخفيض|مجاناً|مجانا|1\+1|ريال|ر\.س|SAR|SR|%|٪|off|discount|deal|promo|bogo|buffet|theme night)/i.test(seg)) return;
      if (/(الدمام|الخبر|المدينة المنورة.*جامعة|al-madinah|islamic university|\bKAFD\b)/i.test(seg) && !/جدة|jeddah/i.test(seg)) return;
      if (platform === "x" && /oroodmix|الخلاصة/i.test(seg)) return;
      if (platform === "reddit" && /jcci\.org\.sa|Jeddah Roznamah/i.test(url + seg)) return;

      const { offerPriceSar, originalPriceSar, discountPercent, offerType, priceTier } = strictPriceAndDiscount(seg);
      if (!discountPercent && !offerPriceSar && !/1\+1|مجان|free|bogo|theme night|buffet/i.test(seg)) return;

      const dist = detectDistrict(`${item.title || ""} ${seg}`);
      const { vertical, cat } = classify(`${item.title || ""} ${seg}`);
      const mMatch = seg.match(/(?:مطعم|مطبخ|مطاعم|كافيه|مقهى|عيادة|عيادات|صالون|مخبز|حلويات|مركز|نادي|ملحمه)\s+([^\s.,!|–—:]{2,}(?:\s+[^\s.,!|–—:]{2,}){0,2})/);
      const titleBase = (item.title || "").replace(/TikTok|Snapchat|Instagram|Make Your Day|Discover/gi, "").split(/[|—–]/)[0].trim();
      const merchantName = (mMatch ? mMatch[0] : urlHandle ? `@${urlHandle}` : titleBase || "Jeddah Business").slice(0, 52);
      const endAt = parseArabicDate(seg) || parseDmyDate(seg) || parseEnDate(seg);
      const startAt = item.published_at ? item.published_at.slice(0, 10) : todayAst();
      const headline = seg.split(/(?<=[.!؟])\s+|\n/)[0].replace(/#\S+/g, "").replace(/\s+\d{2,3}\s*$/, "").trim().slice(0, 105);
      if (headline.length < 12) return;

      const dObj = CONFIG.districts.find((d) => d.name === dist.name) || CONFIG.districts[9];
      const merchantId = `${platform}-${slugify(merchantName)}`;
      const [accentA, accentB] = PALETTES[(ii + si) % PALETTES.length];
      const sourceLabel = urlHandle ? `@${urlHandle}` : platform.toUpperCase();

      merchants.push({
        id: merchantId, slug: slugify(merchantName), nameEn: merchantName, nameAr: merchantName,
        vertical, primaryType: cat, cuisines: vertical === "food" ? [cat] : [], serviceTypes: vertical === "service" ? [cat] : [],
        priceTier, rating: null, reviewCount: 0, district: dist.name, districtAr: dist.nameAr,
        address: `${dist.name}, Jeddah`, lat: dObj.lat, lng: dObj.lng, website: url,
        socials: urlHandle ? { [platform]: urlHandle } : {},
        directorySource: `agent_reach_${platform}`, lastSyncedAt: new Date().toISOString(),
      });

      offers.push({
        id: `snap-${platform}-${ii}-${si}-${slugify(headline).slice(0, 14)}`,
        merchantId, merchantName, merchantNameAr: merchantName, vertical, categoryTag: cat, priceTier,
        district: dist.name, districtAr: dist.nameAr, titleEn: headline, titleAr: headline,
        offerType, offerPriceSar, originalPriceSar, discountPercent, couponCode: null,
        startAt, endAt, datePrecision: endAt ? "exact" : "ongoing_ttl",
        validityNotes: endAt ? `${sourceLabel} · End date: ${endAt}` : `${sourceLabel} public post — verify terms on link`,
        fulfillment: ["in_branch"], status: endAt && endAt < todayAst() ? "expired" : "active",
        confidenceScore: offerPriceSar || discountPercent ? 0.86 : 0.74,
        evidenceQuote: seg.slice(0, 200), extractionEngine: `agent-reach-${platform}`,
        imageUrl: null, sources: [{ platform, url, label: sourceLabel }],
        dataOrigin: "live_agent_reach", accentA, accentB, discoveredAt: new Date().toISOString(),
      });
    });
  });

  return { offers, merchants, handles };
}

export function loadAllSavedSnapshots() {
  const dir = path.join(process.cwd(), "data", "snapshots");
  const files = [
    ["jcci", "jcci-read.txt"],
    ["instagram", "ig-search.txt"],
    ["tiktok", "tiktok-search.txt"],
    ["snapchat", "snapchat-search.txt"],
    ["x", "x-search.txt"],
    ["facebook", "fb-search.txt"],
    ["reddit", "reddit-search.txt"],
    ["web", "clinics-search.txt"],
  ];
  const offers = [], merchants = [], handles = [];
  const stats = {};
  for (const [plat, fname] of files) {
    const res = parseSocialSnapshotFile(path.join(dir, fname), plat);
    offers.push(...res.offers);
    merchants.push(...res.merchants);
    handles.push(...res.handles);
    stats[plat] = { offers: res.offers.length, handles: res.handles.length };
  }
  return { offers, merchants, handles, stats };
}
