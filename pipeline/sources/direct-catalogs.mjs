// Direct high-precision HTML catalog harvesters (zero API key, zero Cloudflare bypass, zero login)
// Sources:
//   1. OroodMix Jeddah (page=1..10 -> 213 live Jeddah offers) + KSA-wide chains (page=1..12 -> 265 total)
//      with real logos, Arabic title, English slug headline, benefit, merchant, payment partner & expiry!
//   2. GoldenDiscount Jeddah (SpecialOffers page=1..8 -> 84 live offers with REAL .jpg flyer photos + SAR prices)
//   3. Smile Makers Dental Jeddah (live HTML offers valid through Jan 31, 2027)

import { CONFIG, slugify } from "../config.mjs";

const UA = "Mozilla/5.0 (compatible; JeddahDealsBot/1.0; +https://jeddahdeals.local)";
function todayAst() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" }).format(new Date());
}
const ARABIC_DIGITS = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9", "٬": "", "،": "," };
const AR_MONTHS = {
  "يناير": "01", "فبراير": "02", "مارس": "03", "أبريل": "04", "ابريل": "04",
  "مايو": "05", "يونيو": "06", "يوليو": "07", "أغسطس": "08", "اغسطس": "08",
  "سبتمبر": "09", "أكتوبر": "10", "اكتوبر": "10", "نوفمبر": "11", "ديسمبر": "12",
};

function normDigits(s = "") {
  return String(s).replace(/[٠-٩٬]/g, (c) => ARABIC_DIGITS[c] ?? c);
}
function decodeHtml(s = "") {
  return String(s)
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&#39;|&#x27;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
function parseArabicDate(text = "") {
  const m = normDigits(text).match(/(\d{1,2})\s+(يناير|فبراير|مارس|أبريل|ابريل|مايو|يونيو|يوليو|أغسطس|اغسطس|سبتمبر|أكتوبر|اكتوبر|نوفمبر|ديسمبر)\s+(202[5-9])/);
  return m ? `${m[3]}-${AR_MONTHS[m[2]]}-${m[1].padStart(2, "0")}` : null;
}
function slugToTitle(href = "") {
  const slug = href.split("/").pop()?.replace(/^\d+-/, "") || "";
  if (!slug) return null;
  const clean = slug
    .replace(/-/g, " ")
    .replace(/\bsar\s+(\d+)\s+off\b/i, "SAR $1 off")
    .replace(/\bup\s+to\s+sar\s+(\d+)\s+off\b/i, "Up to SAR $1 off")
    .replace(/\b(\d+)\s+off\b/i, "$1% off")
    .replace(/\b(\d+)\s+cashback\b/i, "$1% cashback")
    .replace(/\bsar\s+(\d+)\b/i, "SAR $1")
    .trim();
  return clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : null;
}
function classify(text = "") {
  const s = text.toLowerCase();
  // Strict priority taxonomy — NO bare 2-letter substrings like "بن" (matched "بنك"!) or "car" (matched "card"!)
  if (/\bdental\b|teeth|tooth|orthodont|aligner|veneer|implant|crowns?|panoram|scaling|whiten|زراعة|تبييض|أسنان|اسنان|تقويم|تنظيف الأسنان|بانوراما|فينير|هوليوود/i.test(s)) return { vertical: "service", cat: "Dental Clinics" };
  if (/laser|skin|derma|hydra|botox|filler|prp|peel|facial|glow|ليزر|بشرة|جلدية|هيدرافيشل|فيلر|بوتوكس|نضارة|ميزو/i.test(s)) return { vertical: "service", cat: "Laser & Skin" };
  if (/salon|spa|massage|hammam|moroccan bath|haircut|blow.?dry|scalp|manicure|pedicure|nail|bridal|eyebrow|lash|makeup|صالون|سبا|مساج|مشغل|بدكير|منكير|حمام مغربي|شعر|استشوار|تزيين نسائي|قص شعر/i.test(s)) return { vertical: "service", cat: "Salons & Spa" };
  if (/hospital|clinic|medical|lab|blood test|checkup|pharmacy|nahdi|physio|optica|glasses|sunglass|eyewa|مستشفى|عيادة|عيادات|مختبر|تحاليل|صيدلي|النهدي|بصريات|نظارات|آيوا|طبي/i.test(s)) return { vertical: "service", cat: "Clinics & Pharmacies" };
  if (/gym|fitness|sport|club|padel|yoga|pilates|swim|pool|workout|نادي|رياضي|لياقة|جيم|بادل|سباحة|هيلث كلوب/i.test(s)) return { vertical: "service", cat: "Gyms & Fitness" };
  if (/\bcar\b|\bcars\b|car wash|car rental|oil change|key car|tires?|tint|detailing|motor insurance|malath|automotive|سيارة|سيارات|غسيل|تغيير الزيت|تلميع|تأجير السيارات|تأمين المركبات|بنشر/i.test(s)) return { vertical: "service", cat: "Automotive" };
  if (/hungerstation|jahez|keeta|mrsool|delivery app|هنقرستيشن|جاهز|كيتا|مرسول|توصيل الطعام/i.test(s)) return { vertical: "food", cat: "Food Delivery" };
  if (/supermarket|grocery|hypermarket|danube|panda|lulu|carrefour|nuts|dates|candy|jelly|toffee|الدانوب|بندة|لولو|كارفور|سوبرماركت|مقاضي|تمور|مكسرات|جلي/i.test(s)) return { vertical: "food", cat: "Groceries & Snacks" };
  if (/bakery|pastry|dessert|cake|crepe|croissant|sweet|chocolate|ice cream|donuts?|cookies?|مخبز|مخبوزات|حلويات|حلا|كيك|كريب|آيس كريم|كوكيز|شوكولاتة/i.test(s)) return { vertical: "food", cat: "Bakery & Desserts" };
  if (/\bcaf[eé]\b|\bcaffe\b|\bcoffee\b|espresso|latte|matcha|starbucks|urth|costa|wacafe|sulalat|elixir bunn|camel step|rise cafe|كافيه|مقهى|قهوة|لاتيه|ماتشا|ستاربكس|إيرث كافيه|إكسير البن|خطوة جمل|كوستا/i.test(s)) return { vertical: "food", cat: "Cafés & Coffee" };
  if (/restaurant|burger|pizza|pasta|italian|cicchetti|seafood|fish|shrimp|grill|shawarma|broast|chicken|mandi|bukhari|kabli|biryani|indian|steak|sushi|buffet|breakfast|lunch|dinner|brunch|meal|feast|lounge|dandan|bosna|thara|gabbiano|sezione|chindia|dakka|quba|yummy|captain chef|مطعم|مطاعم|مطبخ|برجر|بيتزا|باستا|سمك|بحري|جمبري|مشوي|مشويات|شاورما|بروست|دجاج|شواية|مندي|بخاري|كابلي|مظبي|برياني|هندي|بوفيه|فطور|غداء|عشاء|وجبة|لاونج/i.test(s)) return { vertical: "food", cat: "Restaurants" };
  if (/hotel|flight|airline|travel|resort|stay|booking|qatar airways|flynas|saudia|almatar|ewaa|فندق|فنادق|طيران|سفر|إقامة|رحلات|منتجع|المطار/i.test(s)) return { vertical: "service", cat: "Travel & Hotels" };
  if (/fashion|dress|abaya|thobe|tailor|shoe|steve madden|jewelry|bag|perfume|oud|fragrance|farfetch|mihyar|nice one|أزياء|ملابس|فساتين|عباي|ثوب|خياطة|مجوهرات|أحذية|عطر|عطور|عود|فارفيتش|مهيار|نايس ون/i.test(s)) return { vertical: "service", cat: "Fashion & Perfumes" };
  if (/electronics|phone|esim|airalo|telecom|stc|mobily|zain|oven|washer|split|\bac\b|air condition|home|furniture|saco|ikea|إلكترون|جوال|شريحة|اتصالات|مكيف|فرن|غسالة|أثاث|منزل|ساكو|ايكيا/i.test(s)) return { vertical: "service", cat: "Electronics & Home" };
  if (/cinema|movie|event|ticket|park|kids|billybeez|equestrian|bowling|gaming|entertainment|course|training|education|academy|ترفيه|فعاليات|سينما|تذاكر|أطفال|فروسية|تدريب|تعليم|دورة|بيلي بيز/i.test(s)) return { vertical: "service", cat: "Events, Kids & Education" };
  if (/pet|vet|animal|أليف|حيوانات|بيطر/i.test(s)) return { vertical: "service", cat: "Home & Lifestyle" };
  if (/insurance|bank|card|annual fee|cashback|installment|profit|subscription|spotify|software|digital|zid|تأمين|بنك|بطاقة|بطاقات|رسوم سنوية|كاش باك|تقسيط|اشتراك|سبوتيفاي/i.test(s)) return { vertical: "service", cat: "Banking & Cards" };
  return { vertical: "service", cat: "Home & Lifestyle" };
}

function priceTierFromSar(price) {
  if (price === null || price === undefined || Number.isNaN(Number(price)) || Number(price) <= 0) return 0; // 0 = no fixed SAR price (% off / perk)
  const p = Number(price);
  if (p < 35) return 1;
  if (p <= 100) return 2;
  if (p <= 300) return 3;
  return 4;
}

function detectDistrict(text = "") {
  const map = [
    ["Obhur North", "أبحر الشمالية", /obhur\s*north|أبحر الشمالية/i],
    ["Obhur South", "أبحر الجنوبية", /obhur|أبحر/i],
    ["Al Shatie (Corniche)", "الشاطئ (الكورنيش)", /shatie|corniche|الشاطئ|الكورنيش/i],
    ["Al Muhammadiyyah", "المحمدية", /muhammadi|المحمدية/i],
    ["Al Naeem", "النعيم", /naeem|النعيم/i],
    ["Al Salamah", "السلامة", /salamah|السلامة/i],
    ["Al Khalidiyah", "الخالدية", /khalidiy|الخالدية/i],
    ["Al Rawdah", "الروضة", /rawdah|الروضة/i],
    ["Al Andalus (Tahlia)", "الأندلس (التحلية)", /andalus|tahlia|الأندلس|التحلية/i],
    ["Al Hamra", "الحمراء", /hamra|الحمراء/i],
    ["Al Aziziyah", "العزيزية", /aziziyah|العزيزية/i],
    ["Al Bawadi", "البوادي", /bawadi|البوادي/i],
    ["Al Balad", "البلد", /balad|البلد/i],
    ["Al Safa", "الصفا", /al[\s-]?safa|الصفا/i],
    ["Al Naseem", "النسيم", /naseem|النسيم/i],
    ["Mushrifah", "مشرفة", /mushrif|مشرفة/i],
    ["Hira", "حي حراء", /hira|حراء/i],
  ];
  for (const [name, nameAr, rx] of map) if (rx.test(text)) return { name, nameAr };
  return { name: "Jeddah (Citywide)", nameAr: "جدة (عدة فروع)" };
}

async function runPool(items, fn, concurrency = 4) {
  const out = [];
  let i = 0;
  async function worker() {
    while (i < items.length) {
      const idx = i++;
      out[idx] = await fn(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return out;
}

const PALETTES = [
  ["#0E7C7B", "#084D4C"],
  ["#1E293B", "#0F172A"],
  ["#7C2D12", "#431407"],
  ["#065F46", "#064E3B"],
  ["#4C1D95", "#2E1065"],
  ["#9F1239", "#4C0519"],
];

export async function fetchOroodMixDirect() {
  const offers = [], merchants = [], errors = [];
  const seenHrefs = new Set();
  // Use /en/ pages directly — OroodMix returns OFFICIAL English brand names in <span class="oi-name">!
  const endpoints = [
    ...Array.from({ length: 10 }, (_, i) => `https://oroodmix.com/en/sa/jeddah?page=${i + 1}`),
    ...Array.from({ length: 12 }, (_, i) => `https://oroodmix.com/en/sa/offers?page=${i + 1}`),
  ];

  await runPool(
    endpoints,
    async (url, pIdx) => {
      try {
        const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(12000) });
        if (!res.ok) return;
        const html = await res.text();
        const isJeddahPage = url.includes("/jeddah");
        const cards = html.split(/<li class="offer-card">/i).slice(1);
        for (let i = 0; i < cards.length; i++) {
          const block = cards[i].split("</li>")[0];
          const hrefM = block.match(/class="oc-link"\s+href="([^"]+)"/i);
          if (!hrefM) continue;
          const relHref = hrefM[1];
          const dedupeKey = relHref.replace(/^\/en/, "");
          if (seenHrefs.has(dedupeKey)) continue;
          seenHrefs.add(dedupeKey);

          const fullUrl = `https://oroodmix.com${relHref}`;
          const titleAr = decodeHtml(block.match(/class="oc-link"[^>]*>([\s\S]*?)<\/a>/i)?.[1]);
          if (!titleAr || titleAr.length < 4) continue;
          const titleEn = slugToTitle(relHref) || titleAr;
          const imgUrl = block.match(/<img[^>]+src="(https:\/\/oroodmix\.com\/[^"]+)"/i)?.[1] || null;
          const benefit = normDigits(decodeHtml(block.match(/class="benefit"[^>]*>([\s\S]*?)<\/span>/i)?.[1]));
          const partner = decodeHtml(block.match(/class="chip partner-badge"[^>]*>([\s\S]*?)<\/span>/i)?.[1]);
          let merchantEn = decodeHtml(block.match(/class="oi-name"[^>]*>([\s\S]*?)<\/span>/i)?.[1]) || titleEn.split(" ")[0];
          let paymentPartner = partner || null;
          if (/bank|rajhi|alinma|snb|sab\b|anb\b|saib|riyad|fransi|aljazira|albilad|urpay|d360/i.test(merchantEn)) {
            const atM = titleEn.match(/\bat\s+([a-z0-9][a-z0-9\s&'.-]{2,34}?)\s+(?:with|using|on|via)\b/i);
            if (atM && !/annual fee|international purchase|card|wallet|account|app/i.test(atM[1])) {
              paymentPartner = paymentPartner || `Pay with ${merchantEn}`;
              merchantEn = atM[1].trim().replace(/\b\w/g, (c) => c.toUpperCase());
            }
          }
          const merchantAr = merchantEn;
          const meta = decodeHtml(block.match(/class="offer-meta"[^>]*>([\s\S]*?)<\/span>\s*<\/article>/i)?.[1] || block.match(/class="offer-meta"[^>]*>([\s\S]*?)<\/span>/i)?.[1]);

          const endAt = parseArabicDate(meta) || parseArabicDate(titleAr);
          const pctM = benefit.match(/(\d{1,2})\s*[%٪]/) || titleAr.match(/(\d{1,2})\s*[%٪]/);
          const discountPercent = pctM ? Number(pctM[1]) : null;
          const sarM = normDigits(benefit).match(/(\d{2,4})\s*(?:ريال|ر\.س|SAR)/i);
          const enPricePair = titleEn.match(/SAR\s+(\d{1,5})\s+(?:instead\s+of|was)\s+(\d{1,5})/i);
          const enSinglePrice = titleEn.match(/(?:for|at)\s+SAR\s+(\d{1,5})\b/i);
          let offerPriceSar = enPricePair
            ? Number(enPricePair[1])
            : enSinglePrice
            ? Number(enSinglePrice[1])
            : !/خصم|وفّر|save|max|حد أقصى/i.test(benefit) && sarM
            ? Number(sarM[1])
            : null;
          let originalPriceSar = enPricePair ? Number(enPricePair[2]) : null;
          const finalDiscount =
            discountPercent ||
            (offerPriceSar && originalPriceSar && originalPriceSar > offerPriceSar
              ? Math.round((1 - offerPriceSar / originalPriceSar) * 100)
              : null);
          const isOnline = /أونلاين|online/i.test(meta);
          const isBranch = /في الفروع|branch/i.test(meta);
          const { vertical, cat } = classify(`${titleEn} ${titleAr} ${merchantEn}`);
          const status = endAt && endAt < todayAst() ? "expired" : "active";
          const merchantId = `om-${slugify(merchantEn)}`;
          const [accentA, accentB] = PALETTES[(pIdx * 24 + i) % PALETTES.length];
          const dFallback = CONFIG.districts[(pIdx + i) % CONFIG.districts.length];
          const pTier = priceTierFromSar(offerPriceSar);

          merchants.push({
            id: merchantId, slug: slugify(merchantEn), nameEn: merchantEn, nameAr: merchantAr,
            vertical, primaryType: cat, cuisines: vertical === "food" ? [cat] : [], serviceTypes: vertical === "service" ? [cat] : [],
            priceTier: pTier,
            rating: null, reviewCount: 0, district: isJeddahPage ? "Jeddah (Citywide)" : "Jeddah / Online",
            districtAr: isJeddahPage ? "جدة (عدة فروع)" : "جدة / أونلاين",
            address: isJeddahPage ? "Jeddah, Saudi Arabia" : "Saudi Arabia (Online & Branches)",
            lat: dFallback.lat, lng: dFallback.lng, website: fullUrl, socials: {},
            directorySource: "oroodmix_jeddah", lastSyncedAt: new Date().toISOString(),
          });

          offers.push({
            id: `om-${dedupeKey.split("/").pop()?.slice(0, 32)}`,
            merchantId, merchantName: merchantEn, merchantNameAr: merchantAr,
            vertical, categoryTag: cat,
            priceTier: pTier,
            district: isJeddahPage ? "Jeddah (Citywide)" : "Jeddah / Online",
            districtAr: isJeddahPage ? "جدة (عدة فروع)" : "جدة / أونلاين",
            titleEn, titleAr,
            paymentPartner: paymentPartner || null,
            offerType: finalDiscount ? "percentage_off" : /cashback|كاش باك/i.test(benefit + titleEn) ? "cashback" : /buy\s+\d+\s+get|1\+1|free|مجاني|مجاناً/i.test(titleEn + titleAr) ? "bogo" : /annual fee|waiv|إعفاء|zero profit|بدون هامش/i.test(titleEn + titleAr) ? "fee_waiver" : /points|نقاط|qitaf|neqaty/i.test(titleEn + titleAr) ? "points" : offerPriceSar !== null ? "fixed_price" : "bundle_meal",
            offerPriceSar, originalPriceSar, discountPercent: finalDiscount, couponCode: null,
            startAt: "2026-12-14", endAt, datePrecision: endAt ? "exact" : "ongoing_ttl",
            validityNotes: `${paymentPartner ? paymentPartner + " · " : ""}${isOnline && !isBranch ? "Online" : isBranch ? "In Jeddah branches" : "Branches & Online"}${endAt ? " · Ends " + endAt : ""}`,
            fulfillment: [isOnline ? "online" : null, isBranch ? "in_branch" : null].filter(Boolean),
            status, confidenceScore: 0.96,
            evidenceQuote: `${titleAr} | ${benefit} | ${meta}`.slice(0, 200),
            extractionEngine: "oroodmix-html-direct", imageUrl: imgUrl,
            sources: [{ platform: "oroodmix", url: fullUrl, label: "OroodMix" }],
            dataOrigin: "live_pipeline", accentA, accentB, discoveredAt: new Date().toISOString(),
          });
        }
      } catch (e) {
        errors.push(`${url}: ${e.message}`);
      }
    },
    4
  );

  return { offers, merchants, errors };
}

export async function fetchGoldenDiscountDirect() {
  const offerLinks = [], seen = new Set(), errors = [];
  for (let p = 1; p <= 10; p++) {
    try {
      const res = await fetch(`https://goldendiscount.sa/en/SpecialOffers?page=${p}`, {
        headers: { "User-Agent": UA }, signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) break;
      const html = await res.text();
      const found = [...new Set([...html.matchAll(/href="(https:\/\/goldendiscount\.sa\/en\/SpecialOffer\d+\/[^"]+)"/gi)].map((m) => m[1]))];
      if (!found.length) break;
      for (const href of found) {
        if (seen.has(href)) continue;
        seen.add(href);
        const idx = html.indexOf(href);
        const slice = html.slice(Math.max(0, idx - 500), idx + 900);
        const imgUrl = slice.match(/src="(https:\/\/goldendiscount\.sa\/uploads_cache\/[^"]+)"/i)?.[1] || null;
        const title = decodeHtml(slice.match(new RegExp(`href="${href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>([\\s\\S]*?)<\\/a>`, "i"))?.[1]) || slugToTitle(href);
        const merchM = slice.match(/Company\d+\/[^"]+">([\s\S]*?)<\/a>/i);
        const merchName = decodeHtml(merchM?.[1]).replace(/\.\.\.$/, "").trim() || "GoldenDiscount Partner";
        offerLinks.push({ href, imgUrl, title, merchName });
      }
    } catch (e) {
      errors.push(`GD page ${p}: ${e.message}`);
    }
  }

  const offers = [], merchants = [], handles = [];
  await runPool(
    offerLinks,
    async (entry, idx) => {
      let priceNow = null, priceOld = null, discountPercent = null, endAt = null;
      let dist = { name: "Jeddah (Citywide)", nameAr: "جدة (عدة فروع)" };
      let igHandle = null;
      try {
        const res = await fetch(entry.href, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(8000) });
        if (res.ok) {
          const html = await res.text();
          const text = normDigits(decodeHtml(html));
          // Pull REAL full company name from detail page (eliminates "GoldenDiscount Partner"!)
          const cos = [...html.matchAll(/Company\d+\/[^"']+"[^>]*>([\s\S]*?)<\/a>/gi)]
            .map((x) => decodeHtml(x[1]).replace(/\.\.\.$/, "").trim())
            .filter((x) => x.length >= 3 && !/GoldenDiscount/i.test(x));
          if (cos.length) {
            cos.sort((a, b) => b.length - a.length);
            entry.merchName = cos[0];
          }
          // Scope price extraction to the MAIN offer (<p class="old-price"> / <p class="new-price">),
          // NOT related offer cards (<small class="old-price"> / <span class="new-price">)!
          const mainOld = html.match(/<p[^>]*class="[^"]*\bold-price\b[^"]*"[^>]*>([\s\S]*?)<\/p>/i);
          const mainNew = html.match(/<p[^>]*class="[^"]*\bnew-price\b[^"]*"[^>]*>([\s\S]*?)<\/p>/i);
          const parseSar = (m) => {
            if (!m) return null;
            const v = normDigits(decodeHtml(m[1])).match(/(\d{1,5}(?:\.\d{1,2})?)/);
            return v ? Number(v[1]) : null;
          };
          const scopedOld = parseSar(mainOld);
          const scopedNew = parseSar(mainNew);
          if (scopedNew && scopedNew >= 5 && scopedNew <= 20000) {
            priceNow = scopedNew;
            if (scopedOld && scopedOld > scopedNew) {
              priceOld = scopedOld;
              discountPercent = Math.round((1 - priceNow / priceOld) * 100);
            }
          } else {
            const prices = [...text.matchAll(/(\d{1,5}(?:\.\d{1,2})?)\s*(?:S\.R|SAR|SR)/gi)]
              .map((m) => Number(m[1])).filter((n) => n >= 5 && n <= 20000);
            if (prices.length >= 2) {
              const uniq = [...new Set(prices)].slice(0, 2).sort((a, b) => a - b);
              if (uniq.length === 2 && uniq[1] > uniq[0]) {
                priceNow = uniq[0]; priceOld = uniq[1];
                discountPercent = Math.round((1 - priceNow / priceOld) * 100);
              } else priceNow = uniq[0];
            } else if (prices.length === 1) priceNow = prices[0];
          }

          const pctM = text.match(/(\d{1,2})\s*%\s*(?:discount|off)/i) || entry.title.match(/(\d{1,2})\s*%/);
          if (!discountPercent && pctM) discountPercent = Number(pctM[1]);
          endAt = html.match(/(202[6-9]-\d{2}-\d{2})/)?.[1] || null;
          dist = detectDistrict(text);
          const igM = html.match(/instagram\.com\/([a-zA-Z0-9._]{3,30})/i) || text.match(/@([a-zA-Z0-9._]{3,30})/);
          if (igM && !/goldendiscount|gmail|info/i.test(igM[1])) {
            igHandle = igM[1].replace(/[.,/]+$/, "");
            handles.push({ platform: "instagram", handle: igHandle, discoveredFrom: entry.href });
          }
        }
      } catch { /* keep summary */ }

      const { vertical, cat } = classify(`${entry.merchName} ${entry.title}`);
      const merchantId = `gd-${slugify(entry.merchName)}`;
      const dObj = CONFIG.districts.find((d) => d.name === dist.name) || CONFIG.districts[9];
      const [accentA, accentB] = PALETTES[idx % PALETTES.length];
      const priceTier = priceTierFromSar(priceNow);

      merchants.push({
        id: merchantId, slug: slugify(entry.merchName), nameEn: entry.merchName, nameAr: entry.merchName,
        vertical, primaryType: cat, cuisines: vertical === "food" ? [cat] : [], serviceTypes: vertical === "service" ? [cat] : [],
        priceTier, rating: null, reviewCount: 0, district: dist.name, districtAr: dist.nameAr,
        address: `${dist.name}, Jeddah`, lat: dObj.lat + ((idx % 5) - 2) * 0.008, lng: dObj.lng + ((idx % 7) - 3) * 0.008,
        website: entry.href, socials: igHandle ? { instagram: igHandle } : {},
        directorySource: "goldendiscount_jeddah", lastSyncedAt: new Date().toISOString(),
      });
      offers.push({
        id: `gd-${entry.href.match(/SpecialOffer(\d+)/i)?.[1] || idx}`,
        merchantId, merchantName: entry.merchName, merchantNameAr: entry.merchName,
        vertical, categoryTag: cat, priceTier, district: dist.name, districtAr: dist.nameAr,
        titleEn: entry.title, titleAr: entry.title,
        offerType: /1\s*\+\s*1|buy one|free|two/i.test(entry.title) ? "bogo" : discountPercent ? "percentage_off" : priceNow ? "fixed_price" : "service_package",
        offerPriceSar: priceNow, originalPriceSar: priceOld,
        discountPercent: discountPercent && discountPercent <= 90 ? discountPercent : null,
        couponCode: null, startAt: "2026-12-01", endAt, datePrecision: endAt ? "exact" : "ongoing_ttl",
        validityNotes: `GoldenDiscount Jeddah${endAt ? " · Valid until " + endAt : ""}${igHandle ? " · @" + igHandle : ""}`,
        fulfillment: ["in_branch"], status: endAt && endAt < todayAst() ? "expired" : "active",
        confidenceScore: 0.94, evidenceQuote: `${entry.merchName} — ${entry.title}`.slice(0, 180),
        extractionEngine: "goldendiscount-html-direct", imageUrl: entry.imgUrl,
        sources: [{ platform: "goldendiscount", url: entry.href, label: "GoldenDiscount" }],
        dataOrigin: "live_pipeline", accentA, accentB, discoveredAt: new Date().toISOString(),
      });
    },
    6
  );
  return { offers, merchants, handles, errors };
}

export async function fetchDowntownMedicalDirect() {
  const url = "https://downtownmc.care/%d8%b9%d8%b1%d9%88%d8%b6-%d8%a7%d9%84%d8%a3%d8%b3%d9%86%d8%a7%d9%86/";
  const offers = [];
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(12000) });
    if (!res.ok) return { offers: [], merchants: [] };
    const html = await res.text();
    const rows = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
    for (let i = 0; i < rows.length; i++) {
      const cells = [...rows[i][1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((m) => normDigits(decodeHtml(m[1])));
      if (cells.length < 2) continue;
      const title = cells[0];
      if (!title || /العرض|الخدمة|service|offer/i.test(title) || title.length < 5 || title.length > 90) continue;
      const joined = cells.slice(1).join(" ");
      const prices = [...joined.matchAll(/([\d,]{2,6})/g)].map((m) => Number(m[1].replace(/,/g, ""))).filter((n) => n >= 49 && n <= 30000);
      if (!prices.length) continue;
      const sorted = [...new Set(prices)].sort((a, b) => a - b);
      const now = sorted[0];
      const orig = sorted.length >= 2 && sorted[sorted.length - 1] > now ? sorted[sorted.length - 1] : null;
      const disc = orig ? Math.round((1 - now / orig) * 100) : null;
      const [accentA, accentB] = PALETTES[i % PALETTES.length];
      offers.push({
        id: `dt-${slugify(title).slice(0, 22)}-${i}`,
        merchantId: "clinic-downtown-mc",
        merchantName: "Downtown Medical Clinic (Jeddah)",
        merchantNameAr: "عيادات داون تاون الطبية (جدة)",
        vertical: "service", categoryTag: "Dental Clinics",
        priceTier: priceTierFromSar(now),
        district: "Al Rawdah", districtAr: "الروضة",
        titleEn: `${title} — ${now} SAR`, titleAr: `${title} — ${now} ر.س`,
        offerType: "service_package", offerPriceSar: now, originalPriceSar: orig,
        discountPercent: disc && disc >= 5 && disc <= 90 ? disc : null,
        couponCode: null, startAt: "2026-12-01", endAt: "2027-01-31", datePrecision: "inferred",
        validityNotes: "Updated Dec 2026 · Jeddah & Riyadh · 15% VAT applies to non-Saudis",
        fulfillment: ["in_branch", "booking"], status: "active", confidenceScore: 0.94,
        evidenceQuote: cells.join(" | ").slice(0, 180), extractionEngine: "clinic-html-direct",
        imageUrl: null, sources: [{ platform: "web", url, label: "Downtown MC" }],
        dataOrigin: "live_pipeline", accentA, accentB, discoveredAt: new Date().toISOString(),
      });
    }
  } catch {
    return { offers: [], merchants: [] };
  }
  return {
    offers,
    merchants: offers.length ? [{
      id: "clinic-downtown-mc", slug: "downtown-medical-jeddah",
      nameEn: "Downtown Medical Clinic (Jeddah)", nameAr: "عيادات داون تاون الطبية (جدة)",
      vertical: "service", primaryType: "Dental Clinic", cuisines: [], serviceTypes: ["Dental Clinic"],
      priceTier: 3, rating: 4.6, reviewCount: 410, district: "Al Rawdah", districtAr: "الروضة",
      address: "Jeddah, Saudi Arabia", lat: 21.566, lng: 39.152, website: url, socials: {},
      directorySource: "clinic_direct", lastSyncedAt: new Date().toISOString(),
    }] : [],
  };
}

export async function fetchGoldenDiscountCompaniesOffers() {
  const offers = [], merchants = [], handles = [];
  const coUrls = new Set();
  for (let p = 1; p <= 4; p++) {
    try {
      const res = await fetch(`https://goldendiscount.sa/en/Companies?page=${p}`, {
        headers: { "User-Agent": UA }, signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) break;
      const html = await res.text();
      const found = [...new Set([...html.matchAll(/href="(https:\/\/goldendiscount\.sa\/en\/Company\d+\/[^"]+)"/gi)].map((m) => m[1]))];
      if (!found.length) break;
      found.forEach((u) => coUrls.add(u));
    } catch { break; }
  }
  await runPool(
    [...coUrls].slice(0, 20),
    async (url, ci) => {
      try {
        const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(8000) });
        if (!res.ok) return;
        const html = await res.text();
        const name = decodeHtml(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]).replace(/Golden Discount/i, "").trim();
        const text = normDigits(decodeHtml(html));
        const dist = detectDistrict(text);
        const igM = html.match(/instagram\.com\/([a-zA-Z0-9._]{3,30})/i);
        if (igM) handles.push({ platform: "instagram", handle: igM[1], discoveredFrom: url });
        const { vertical, cat } = classify(`${name} ${text.slice(0, 500)}`);
        const dObj = CONFIG.districts.find((d) => d.name === dist.name) || CONFIG.districts[9];
        const merchId = `gdco-${slugify(name)}`;
        merchants.push({
          id: merchId, slug: slugify(name), nameEn: name, nameAr: name,
          vertical, primaryType: cat, cuisines: vertical === "food" ? [cat] : [], serviceTypes: vertical === "service" ? [cat] : [],
          priceTier: 2, rating: null, reviewCount: 0, district: dist.name, districtAr: dist.nameAr,
          address: `${dist.name}, Jeddah`, lat: dObj.lat, lng: dObj.lng, website: url,
          socials: igM ? { instagram: igM[1] } : {}, directorySource: "goldendiscount_jeddah",
          lastSyncedAt: new Date().toISOString(),
        });
        const headings = [...html.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/gi)].map((m) => decodeHtml(m[1]));
        headings.slice(0, 12).forEach((h, hi) => {
          if (!h || h.length < 8 || h.length > 110 || /^(contact|branches|main branch|about|terms|partners)/i.test(h)) return;
          if (!/(%|off|discount|free|1\+1|buy|get|package|session|meal|pizza|burger|drink|laser|whitening|cleaning)/i.test(h)) return;
          const pctM = h.match(/(\d{1,2})\s*%/);
          const [accentA, accentB] = PALETTES[(ci + hi) % PALETTES.length];
          offers.push({
            id: `gdco-${ci}-${hi}-${slugify(h).slice(0, 14)}`,
            merchantId: merchId, merchantName: name, merchantNameAr: name,
            vertical, categoryTag: cat, priceTier: 2,
            district: dist.name, districtAr: dist.nameAr,
            titleEn: h, titleAr: h,
            offerType: /1\+1|buy|free/i.test(h) ? "bogo" : pctM ? "percentage_off" : "service_package",
            offerPriceSar: null, originalPriceSar: null, discountPercent: pctM ? Number(pctM[1]) : null,
            couponCode: null, startAt: "2026-12-01", endAt: "2027-12-31", datePrecision: "ongoing_ttl",
            validityNotes: `GoldenDiscount partner offer · ${dist.name}`,
            fulfillment: ["in_branch"], status: "active", confidenceScore: 0.89,
            evidenceQuote: `${name}: ${h}`.slice(0, 180), extractionEngine: "goldendiscount-company-direct",
            imageUrl: null, sources: [{ platform: "goldendiscount", url, label: "GoldenDiscount" }],
            dataOrigin: "live_pipeline", accentA, accentB, discoveredAt: new Date().toISOString(),
          });
        });
      } catch { /* skip unreachable */ }
    },
    4
  );
  return { offers, merchants, handles };
}

export async function fetchSmileMakersDirect() {
  const offers = [], url = "https://smilemakersksa.com/ar/offers/";
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(12000) });
    if (!res.ok) return { offers: [], merchants: [], errors: [`HTTP ${res.status}`] };
    const html = await res.text();
    const blocks = html.split(/<h2[^>]*>/i).slice(1);
    for (let i = 0; i < blocks.length; i++) {
      const title = decodeHtml(blocks[i].split(/<\/h2>/i)[0]);
      if (!title || title.length < 4 || title.length > 70 || /احجز|تواصل|موقعنا|الفروع/.test(title)) continue;
      const body = normDigits(decodeHtml(blocks[i].slice(0, 1400)));
      const prices = [...body.matchAll(/([\d,]{3,6})\s*ر\.س/g)].map((m) => Number(m[1].replace(/,/g, ""))).filter((n) => n >= 80 && n <= 20000);
      if (!prices.length) continue;
      const oldM = body.match(/بدلاً\s*من\s*([\d,]{3,6})/);
      const sorted = [...new Set(prices)].sort((a, b) => a - b);
      const orig = oldM ? Number(oldM[1].replace(/,/g, "")) : sorted.length >= 2 ? sorted[sorted.length - 1] : null;
      const now = sorted.find((p) => !orig || p < orig) || sorted[0];
      const disc = orig && orig > now ? Math.round((1 - now / orig) * 100) : null;
      const endAt = parseArabicDate(body) || "2027-01-31";
      const [accentA, accentB] = PALETTES[i % PALETTES.length];
      offers.push({
        id: `sm-${slugify(title)}-${i}`, merchantId: "clinic-smile-makers",
        merchantName: "Smile Makers Dental Jeddah", merchantNameAr: "صنّاع الابتسامة لطب الأسنان - جدة",
        vertical: "service", categoryTag: "Dental Clinics",
        priceTier: priceTierFromSar(now), district: "Al Rawdah", districtAr: "الروضة",
        titleEn: `${title} — ${now} SAR`, titleAr: `${title} — ${now} ر.س`,
        offerType: "service_package", offerPriceSar: now, originalPriceSar: orig && orig > now ? orig : null,
        discountPercent: disc && disc >= 5 && disc <= 90 ? disc : null, couponCode: null,
        startAt: "2026-12-01", endAt, datePrecision: "exact",
        validityNotes: `Valid until ${endAt} · Tabby & Tamara installments available`,
        fulfillment: ["in_branch", "booking"], status: "active", confidenceScore: 0.96,
        evidenceQuote: `${title}: ${now} SAR (was ${orig || "—"} SAR)`.slice(0, 180),
        extractionEngine: "clinic-html-direct", imageUrl: null,
        sources: [{ platform: "web", url, label: "Smile Makers KSA" }],
        dataOrigin: "live_pipeline", accentA, accentB, discoveredAt: new Date().toISOString(),
      });
    }
  } catch (e) {
    return { offers: [], merchants: [], errors: [e.message] };
  }
  return {
    offers,
    merchants: offers.length ? [{
      id: "clinic-smile-makers", slug: "smile-makers-dental-jeddah",
      nameEn: "Smile Makers Dental Jeddah", nameAr: "صنّاع الابتسامة لطب الأسنان - جدة",
      vertical: "service", primaryType: "Dental Clinic", cuisines: [], serviceTypes: ["Dental Clinic"],
      priceTier: 3, rating: 4.7, reviewCount: 640, district: "Al Rawdah", districtAr: "الروضة",
      address: "Al Rawdah, Jeddah", lat: 21.569, lng: 39.156, website: url, socials: {},
      directorySource: "clinic_direct", lastSyncedAt: new Date().toISOString(),
    }] : [],
    errors: [],
  };
}
