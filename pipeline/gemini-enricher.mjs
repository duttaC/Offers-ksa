// Gemini-Powered Offer Research, Verification, Bilingual Normalization & Flyer OCR Engine
// - Batches offers (18/call) through gemini-3.5-flash-lite with strict JSON schema
// - Persists content-hash cache in data/gemini-cache.json so repeat cron runs cost ~0 quota
// - Resolves real merchant brands (eliminates "@jed4all", "Saudi Dining Offers...", typos)
// - Writes crisp bilingual EN/AR headlines (no truncation, no hashtags/emojis/phone spam)
// - Extracts exact prices incl. Arabic decimals ("17،5" -> 17.5), real end dates, districts
// - Rejects expired promos (e.g., Sept National Day, Dec 13-23), non-offers, recruitment spam, non-Jeddah posts
// - Runs multimodal Vision OCR on flyer images missing price or expiry date!

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { CONFIG } from "./config.mjs";
import { callGeminiGenerate, fetchImageAsBase64, getGeminiConfig, parseLooseJson } from "./vision-extractor.mjs";

const CACHE_PATH = path.join(process.cwd(), "data", "gemini-cache.json");

export const VALID_CATEGORIES = {
  "Restaurants": "food",
  "Cafés & Coffee": "food",
  "Food Delivery": "food",
  "Groceries & Snacks": "food",
  "Bakery & Desserts": "food",
  "Dental Clinics": "service",
  "Laser & Skin": "service",
  "Salons & Spa": "service",
  "Clinics & Pharmacies": "service",
  "Gyms & Fitness": "service",
  "Automotive": "service",
  "Travel & Hotels": "service",
  "Fashion & Perfumes": "service",
  "Electronics & Home": "service",
  "Banking & Cards": "service",
  "Events, Kids & Education": "service",
  "Home & Lifestyle": "service",
};

const OFFER_TYPES = new Set([
  "percentage_off", "fixed_price", "bogo", "free_item", "cashback",
  "fee_waiver", "points", "bundle_meal", "service_package", "seasonal_event",
]);

function todayAst() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" }).format(new Date());
}

function loadCache() {
  try {
    if (fs.existsSync(CACHE_PATH)) return JSON.parse(fs.readFileSync(CACHE_PATH, "utf8"));
  } catch { /* start fresh */ }
  return { offers: {}, flyers: {} };
}

function saveCache(cache) {
  fs.mkdirSync(path.dirname(CACHE_PATH), { recursive: true });
  const tmp = `${CACHE_PATH}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(cache), "utf8");
  fs.renameSync(tmp, CACHE_PATH);
}

function hashOffer(o) {
  const sig = `${o.id}|${o.merchantName}|${o.titleEn}|${o.titleAr}|${(o.evidenceQuote || "").slice(0, 220)}|${o.endAt || ""}|${o.offerPriceSar ?? ""}`;
  return crypto.createHash("sha1").update(sig).digest("hex").slice(0, 16);
}

function normalizeDistrict(name) {
  if (!name || /citywide|online|multiple/i.test(name)) {
    return /online/i.test(name || "")
      ? { name: "Jeddah / Online", nameAr: "جدة / أونلاين" }
      : { name: "Jeddah (Citywide)", nameAr: "جدة (عدة فروع)" };
  }
  const low = name.toLowerCase();
  const match = CONFIG.districts.find(
    (d) => d.name.toLowerCase() === low || low.includes(d.name.toLowerCase().replace(/^al\s+/, ""))
  );
  if (match) return { name: match.name, nameAr: match.nameAr };
  if (/safa|الصفا/i.test(low)) return { name: "Al Safa", nameAr: "الصفا" };
  if (/naseem|النسيم/i.test(low)) return { name: "Al Naseem", nameAr: "النسيم" };
  if (/wafa|الوفاء/i.test(low)) return { name: "Al Wafa", nameAr: "الوفاء" };
  if (/hira|حراء/i.test(low)) return { name: "Hira", nameAr: "حي حراء" };
  if (/mushrif|مشرفة/i.test(low)) return { name: "Mushrifah", nameAr: "مشرفة" };
  if (/rehab|الرحاب/i.test(low)) return { name: "Al Rehab", nameAr: "الرحاب" };
  return { name: "Jeddah (Citywide)", nameAr: "جدة (عدة فروع)" };
}

function buildBatchPrompt(items, today) {
  const cats = Object.keys(VALID_CATEGORIES).join(", ");
  const districts = CONFIG.districts.map((d) => d.name).join(", ") + ", Al Safa, Al Naseem, Al Wafa, Hira, Jeddah (Citywide), Jeddah / Online";
  return `You are a senior deal-verification editor for "Jeddah Deals (عروض جدة)", a consumer marketplace in Jeddah, Saudi Arabia (currency SAR, timezone Asia/Riyadh).
Today's date is ${today}.

Carefully inspect EACH raw scraped offer below (source text may be messy Arabic, English, social media caption, bank promo slug, or JCCI table).
Return ONLY a valid JSON array of objects, ONE per input item in exact same order, preserving "idx".

Rules:
1. "is_valid_offer": boolean. Set FALSE if ANY of these apply:
   - The offer clearly ended BEFORE ${today} (e.g., Saudi National Day / اليوم الوطني Sept 23, 2026; "December 13 to 23" when today is ${today}; Ramadan/Eid past events; dates before ${today}).
   - It is NOT a real consumer discount/offer (e.g., recruitment/hiring post, news headline, generic "Saudi Dining Offers" article title with no specific offer, personal rant/review, question, tour video, spam).
   - It explicitly targets ONLY another city (Riyadh-only, Dammam-only, Khobar-only, Madinah-only, Dubai-only) and NOT Jeddah or nationwide/online KSA.
   - No concrete benefit (no % off, no SAR price, no 1+1/free item, no cashback/fee waiver/points, no package/seasonal dinner).
2. "merchant_name_en": Clean official English brand/business name (max 48 chars, proper Title Case). Resolve real brand from quote (NOT aggregator handle like "@jed4all", "@altawfiralmuna", "@msrylslmy", NOT "Saudi Dining Offers...", NOT payment bank when the quote says "X% off at BRAND with BANK"). Transliterate/correct typos like "Proust Gennar" -> "Broast Jannar".
3. "merchant_name_ar": Clean official Arabic brand name (max 48 chars).
4. "title_en": Crisp, scannable English deal headline (max 68 chars, proper capitalization). State the actual offer clearly (e.g. "20% Off Entire Menu", "Broast Meal — 17.5 SAR", "Laser Full Body — 299 SAR"). NO emojis, NO hashtags, NO phone numbers, NO trailing "...", NO view/like counts, NO "at BRAND with BANK" fluff when bank is in payment_partner.
5. "title_ar": Crisp natural Arabic deal headline (max 68 chars). NO emojis/hashtags/phone numbers.
6. "category": MUST be EXACTLY one of: ${cats}
7. "offer_price_sar": Exact numeric price in SAR (decimal allowed, e.g. Arabic "17،5" = 17.5), or null. NEVER use weight ("800 grams"), headcount ("15 people"), year, discount %, phone number, or minimum spend threshold as offer_price_sar! If the deal is "% off" with no fixed item price, set null.
8. "original_price_sar": Original crossed-out price in SAR if explicitly stated as higher than offer_price_sar, else null.
9. "discount_percent": Integer 3..95 if explicitly stated OR mathematically derived from (original_price_sar - offer_price_sar)/original_price_sar, else null.
10. "offer_type": One of: percentage_off, fixed_price, bogo, free_item, cashback, fee_waiver, points, bundle_meal, service_package, seasonal_event
11. "payment_partner": If offer requires a specific bank/card/wallet (e.g. "SNB Cards", "Al Rajhi Cards", "STC Bank", "Riyad Bank"), put it here; else null.
12. "coupon_code": Promo code if explicitly stated, else null.
13. "start_at": "YYYY-MM-DD" if stated, else null.
14. "end_at": "YYYY-MM-DD" if stated or clearly implied (e.g. "end of December" -> "${today.slice(0, 4)}-12-31", "National Day 96" -> "2026-09-23", "Dec 13 to 23" -> "2026-12-23", "NYE" -> "${today.slice(0, 4)}-12-31"), else null.
15. "district": Best matching Jeddah district from: ${districts}
16. "validity_notes": Concise English note (max 90 chars) e.g. "Dine-in only · Ends Dec 31" or "Pay with SNB Cards · Online & Branches".
17. "quality_score": Number 0.0 to 1.0 (use < 0.55 for vague/low-trust items, 0.85+ for concrete verified deals).

Input JSON:
${JSON.stringify(items)}`;
}

async function runFlyerOcr(offers, cache, maxFlyers = 20) {
  const candidates = offers
    .filter((o) => o.imageUrl && /^https?:\/\//i.test(o.imageUrl) && !/oroodmix\.com\/media\/logos/i.test(o.imageUrl))
    .filter((o) => !o.offerPriceSar || !o.endAt || !o.discountPercent)
    .slice(0, maxFlyers);

  let ocrCount = 0;
  let ocrHits = 0;
  const today = todayAst();
  for (const o of candidates) {
    const cKey = `img:${o.imageUrl}`;
    let parsed = cache.flyers[cKey];
    if (!parsed) {
      const img = await fetchImageAsBase64(o.imageUrl);
      if (!img) continue;
      try {
        const prompt = `Read this Jeddah, Saudi Arabia promo flyer image (Arabic and/or English). Today is ${today}.
Return ONLY strict JSON (no fences):
{"offer_price_sar": number|null, "original_price_sar": number|null, "discount_percent": number|null, "end_at": "YYYY-MM-DD"|null, "coupon_code": string|null, "merchant_name": string|null, "note": "short OCR detail or null"}`;
        const { text } = await callGeminiGenerate({
          parts: [{ text: prompt }, { inline_data: { mime_type: img.mimeType, data: img.data } }],
          temperature: 0.05,
          timeoutMs: 22000,
        });
        parsed = parseLooseJson(text);
        cache.flyers[cKey] = parsed;
        ocrCount++;
        await new Promise((r) => setTimeout(r, 400));
      } catch {
        continue;
      }
    }
    if (!parsed) continue;
    let updated = false;
    if (!o.offerPriceSar && typeof parsed.offer_price_sar === "number" && parsed.offer_price_sar > 0 && parsed.offer_price_sar <= 20000) {
      o.offerPriceSar = parsed.offer_price_sar;
      updated = true;
    }
    if (!o.originalPriceSar && typeof parsed.original_price_sar === "number" && parsed.original_price_sar > (o.offerPriceSar || 0)) {
      o.originalPriceSar = parsed.original_price_sar;
      updated = true;
    }
    if (!o.discountPercent && typeof parsed.discount_percent === "number" && parsed.discount_percent >= 3 && parsed.discount_percent <= 95) {
      o.discountPercent = Math.round(parsed.discount_percent);
      updated = true;
    }
    if (!o.endAt && typeof parsed.end_at === "string" && /^\d{4}-\d{2}-\d{2}$/.test(parsed.end_at)) {
      o.endAt = parsed.end_at;
      o.datePrecision = "ocr_verified";
      updated = true;
    }
    if (!o.couponCode && parsed.coupon_code && typeof parsed.coupon_code === "string") {
      o.couponCode = parsed.coupon_code.trim().toUpperCase().slice(0, 18);
      updated = true;
    }
    if (updated) {
      o.aiVerified = true;
      o.extractionEngine = `${o.extractionEngine || "direct"}+gemini-ocr`;
      ocrHits++;
    }
  }
  return { ocrCount, ocrHits, checked: candidates.length };
}

const BATCH_SCHEMA = {
  type: "ARRAY",
  items: {
    type: "OBJECT",
    properties: {
      idx: { type: "INTEGER" },
      is_valid_offer: { type: "BOOLEAN" },
      merchant_name_en: { type: "STRING" },
      merchant_name_ar: { type: "STRING" },
      title_en: { type: "STRING" },
      title_ar: { type: "STRING" },
      category: { type: "STRING", enum: Object.keys(VALID_CATEGORIES) },
      offer_price_sar: { type: "NUMBER", nullable: true },
      original_price_sar: { type: "NUMBER", nullable: true },
      discount_percent: { type: "INTEGER", nullable: true },
      offer_type: { type: "STRING", enum: [...OFFER_TYPES] },
      payment_partner: { type: "STRING", nullable: true },
      coupon_code: { type: "STRING", nullable: true },
      start_at: { type: "STRING", nullable: true },
      end_at: { type: "STRING", nullable: true },
      district: { type: "STRING" },
      validity_notes: { type: "STRING" },
      quality_score: { type: "NUMBER" },
    },
    required: ["idx", "is_valid_offer", "merchant_name_en", "merchant_name_ar", "title_en", "title_ar", "category", "offer_type", "quality_score"],
  },
};

export async function enrichOffersWithGemini(offers, { batchSize = 12, concurrency = 2, maxFlyerOcr = 20, maxNewItems = 600 } = {}) {
  const { apiKey, model } = getGeminiConfig();
  if (!apiKey) {
    return {
      offers,
      stats: { enabled: false, model: null, cached: 0, enriched: 0, rejected: 0, flyerOcr: 0, flyerHits: 0 },
    };
  }

  const today = todayAst();
  const cache = loadCache();
  let cachedHits = 0;
  let apiCalls = 0;
  let enrichedNew = 0;
  const toProcess = [];
  const resultsByHash = new Map();

  for (const o of offers) {
    const h = hashOffer(o);
    if (cache.offers[h]) {
      resultsByHash.set(h, cache.offers[h]);
      cachedHits++;
    } else if (toProcess.length < maxNewItems) {
      toProcess.push({ offer: o, hash: h });
    }
  }

  // Run batches with gentle concurrency so we respect free-tier RPM cleanly
  const batches = [];
  for (let i = 0; i < toProcess.length; i += batchSize) {
    batches.push(toProcess.slice(i, i + batchSize));
  }

  let cursor = 0;
  let failBatches = 0;
  async function worker() {
    while (cursor < batches.length) {
      const bi = cursor++;
      const batch = batches[bi];
      const payload = batch.map(({ offer: o }, idx) => ({
        idx,
        source: o.sources?.[0]?.platform || "web",
        merchant: o.merchantName,
        title_en: o.titleEn,
        title_ar: o.titleAr && o.titleAr !== o.titleEn ? o.titleAr : undefined,
        category_guess: o.categoryTag,
        price_guess: o.offerPriceSar,
        orig_price_guess: o.originalPriceSar,
        discount_guess: o.discountPercent,
        payment_partner: o.paymentPartner || undefined,
        start_at: o.startAt || undefined,
        end_at: o.endAt || undefined,
        district_guess: o.district,
        quote: String(o.evidenceQuote || "").slice(0, 260),
      }));
      try {
        const { text, model: usedModel } = await callGeminiGenerate({
          parts: [{ text: buildBatchPrompt(payload, today) }],
          temperature: 0.1,
          timeoutMs: 45000,
          responseSchema: BATCH_SCHEMA,
        });
        apiCalls++;
        const arr = parseLooseJson(text);
        if (!Array.isArray(arr)) throw new Error("Gemini batch did not return JSON array");
        for (const row of arr) {
          const entry = batch[row.idx];
          if (!entry) continue;
          const record = { ...row, _model: usedModel };
          cache.offers[entry.hash] = record;
          resultsByHash.set(entry.hash, record);
          enrichedNew++;
        }
        if ((bi + 1) % 5 === 0) saveCache(cache);
      } catch (e) {
        failBatches++;
        console.warn(`[GeminiEnrich] Batch ${bi + 1}/${batches.length} failed:`, e.message);
      }
      await new Promise((r) => setTimeout(r, 350));
    }
  }

  if (batches.length) {
    console.log(`[GeminiEnrich] Enriching ${toProcess.length} offers in ${batches.length} batches via ${model} (${cachedHits} cached)...`);
    await Promise.all(Array.from({ length: Math.min(concurrency, batches.length) }, worker));
    saveCache(cache);
  }

  // Apply AI enrichment + strict validity/expiry filter
  const out = [];
  let rejected = 0;
  for (const o of offers) {
    const h = hashOffer(o);
    const r = resultsByHash.get(h);
    if (!r) {
      out.push(o);
      continue;
    }
    if (r.is_valid_offer === false || (typeof r.quality_score === "number" && r.quality_score < 0.55)) {
      rejected++;
      continue;
    }
    const cat = VALID_CATEGORIES[r.category] ? r.category : o.categoryTag;
    const vertical = VALID_CATEGORIES[cat] || o.vertical;
    const dist = normalizeDistrict(r.district || o.district);
    const offerPrice =
      r.offer_price_sar === null
        ? null
        : typeof r.offer_price_sar === "number" && r.offer_price_sar > 0 && r.offer_price_sar <= 50000
        ? Math.round(r.offer_price_sar * 100) / 100
        : o.offerPriceSar;
    const origPrice =
      r.original_price_sar === null
        ? null
        : typeof r.original_price_sar === "number" && offerPrice && r.original_price_sar > offerPrice
        ? Math.round(r.original_price_sar * 100) / 100
        : null;
    let disc =
      typeof r.discount_percent === "number" && r.discount_percent >= 3 && r.discount_percent <= 95
        ? Math.round(r.discount_percent)
        : o.discountPercent;
    if (!disc && offerPrice && origPrice && origPrice > offerPrice) {
      disc = Math.round((1 - offerPrice / origPrice) * 100);
    }
    const endAt = typeof r.end_at === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.end_at) ? r.end_at : o.endAt;
    const startAt = typeof r.start_at === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.start_at) ? r.start_at : o.startAt;
    if (endAt && endAt < today) {
      rejected++;
      continue;
    }

    const updated = {
      ...o,
      merchantName: (r.merchant_name_en && String(r.merchant_name_en).trim()) || o.merchantName,
      merchantNameAr: (r.merchant_name_ar && String(r.merchant_name_ar).trim()) || o.merchantNameAr,
      titleEn: (r.title_en && String(r.title_en).trim().slice(0, 90)) || o.titleEn,
      titleAr: (r.title_ar && String(r.title_ar).trim().slice(0, 90)) || o.titleAr,
      categoryTag: cat,
      vertical,
      offerPriceSar: offerPrice,
      originalPriceSar: origPrice,
      discountPercent: disc,
      offerType: OFFER_TYPES.has(r.offer_type) ? r.offer_type : o.offerType,
      paymentPartner: r.payment_partner !== undefined ? (r.payment_partner || null) : (o.paymentPartner || null),
      couponCode: r.coupon_code !== undefined ? (r.coupon_code ? String(r.coupon_code).toUpperCase().slice(0, 20) : null) : o.couponCode,
      startAt,
      endAt,
      datePrecision: endAt ? (o.datePrecision === "exact" ? "exact" : "ai_verified") : o.datePrecision,
      district: dist.name,
      districtAr: dist.nameAr,
      validityNotes: (r.validity_notes && String(r.validity_notes).trim().slice(0, 120)) || o.validityNotes,
      confidenceScore: typeof r.quality_score === "number" ? Math.max(0.55, Math.min(0.99, r.quality_score)) : o.confidenceScore,
      status: startAt && startAt > today ? "upcoming" : "active",
      aiVerified: true,
      extractionEngine: `${r._model || model}`,
    };
    out.push(updated);
  }

  // Optional multimodal flyer OCR pass for real flyer images missing price/expiry
  const flyerRes = maxFlyerOcr > 0 ? await runFlyerOcr(out, cache, maxFlyerOcr) : { ocrCount: 0, ocrHits: 0, checked: 0 };
  if (flyerRes.ocrCount > 0) saveCache(cache);

  return {
    offers: out,
    stats: {
      enabled: true,
      model,
      cached: cachedHits,
      enriched: enrichedNew,
      rejected,
      apiCalls,
      failBatches,
      flyerOcr: flyerRes.ocrCount,
      flyerHits: flyerRes.ocrHits,
    },
  };
}
