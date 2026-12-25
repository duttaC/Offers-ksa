// Multimodal Vision + Text Offer Extractor
// - Uses Gemini 3.5 Flash-Lite REST API via x-goog-api-key header (reads Arabic & English flyer images + captions!)
// - Cleanly falls back to bilingual AR/EN rule-based extractor when no key is set or quota fails.

function todayAst() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" }).format(new Date());
}

function buildExtractPrompt() {
  const today = todayAst();
  return `You are a structured deal extractor for Jeddah, Saudi Arabia (currency SAR, timezone Asia/Riyadh).
Today's date is ${today}.
Analyze the attached post caption AND image/flyer (if provided).
Return ONLY strict JSON matching this exact shape (no markdown fences):
{
  "is_offer": boolean,
  "title_en": "crisp English offer headline (max 70 chars)",
  "title_ar": "crisp Arabic offer headline (max 70 chars)",
  "merchant_name": "actual restaurant or business name or null",
  "vertical": "food" | "service",
  "category_tag": "Restaurants | Cafés & Coffee | Food Delivery | Groceries & Snacks | Bakery & Desserts | Dental Clinics | Laser & Skin | Salons & Spa | Clinics & Pharmacies | Gyms & Fitness | Automotive | Travel & Hotels | Fashion & Perfumes | Electronics & Home | Banking & Cards | Events, Kids & Education | Home & Lifestyle",
  "offer_type": "percentage_off" | "fixed_price" | "bogo" | "bundle_meal" | "service_package" | "seasonal_event" | "free_item" | "cashback" | "fee_waiver" | "points",
  "offer_price_sar": number | null,
  "original_price_sar": number | null,
  "discount_percent": number | null,
  "coupon_code": string | null,
  "start_at": "YYYY-MM-DD or null",
  "end_at": "YYYY-MM-DD or null",
  "validity_notes": "short note e.g. Mon-Wed 12-4pm or Ends Dec 31 or Ongoing",
  "fulfillment": ["dine_in" | "takeaway" | "delivery" | "in_branch" | "booking" | "online"],
  "confidence_score": number between 0 and 1,
  "evidence_quote": "short exact text from flyer/caption justifying price/date"
}`;
}

export async function fetchImageAsBase64(url) {
  if (!url || !/^https?:\/\//i.test(url)) return null;
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "JeddahDealsBot/1.0" },
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return null;
    const ct = res.headers.get("content-type") || "image/jpeg";
    if (!ct.startsWith("image/")) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 1500 || buf.length > 4_000_000) return null;
    return { mimeType: ct.split(";")[0], data: buf.toString("base64") };
  } catch {
    return null;
  }
}

export function getGeminiConfig() {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  const preferred = (process.env.GEMINI_MODEL || "gemini-3.5-flash-lite").trim();
  // gemini-2.5-flash is deprecated (404) for new AI Studio projects; auto-upgrade gracefully
  const model = /^gemini-2\.5-flash$/i.test(preferred) ? "gemini-3.5-flash-lite" : preferred;
  return { apiKey, model, fallbackModel: "gemini-3.1-flash-lite" };
}

export async function callGeminiGenerate({ parts, temperature = 0.1, timeoutMs = 30000, jsonMode = true, responseSchema = null }) {
  const { apiKey, model, fallbackModel } = getGeminiConfig();
  if (!apiKey) throw new Error("Missing GEMINI_API_KEY");
  const candidates = [model, fallbackModel].filter((m, i, a) => m && a.indexOf(m) === i);

  let lastErr = null;
  for (const m of candidates) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey,
            },
            body: JSON.stringify({
              contents: [{ parts }],
              generationConfig: {
                ...(jsonMode ? { responseMimeType: "application/json" } : {}),
                ...(responseSchema ? { responseSchema } : {}),
                temperature,
              },
            }),
            signal: AbortSignal.timeout(timeoutMs),
          }
        );
        if (res.status === 429 && attempt === 0) {
          await new Promise((r) => setTimeout(r, 3500));
          continue;
        }
        if (!res.ok) {
          const body = await res.text().catch(() => "");
          lastErr = new Error(`Gemini HTTP ${res.status} (${m}): ${body.slice(0, 140)}`);
          break;
        }
        const data = await res.json();
        const rawText = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("");
        return { text: rawText, model: m };
      } catch (e) {
        lastErr = e;
        if (attempt === 0) await new Promise((r) => setTimeout(r, 1500));
      }
    }
  }
  throw lastErr || new Error("Gemini request failed");
}

export function parseLooseJson(text = "") {
  const trimmed = String(text || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  try {
    return JSON.parse(trimmed);
  } catch {
    // Repair occasional unquoted Arabic string values emitted by fast models
    const repaired = trimmed.replace(/:\s*([^\s"\[{\d\-tfn][^,\n}\]]*?)"?\s*(?=[,}\]])/g, (m, val) => {
      const clean = val.trim().replace(/^"|"$/g, "").replace(/"/g, '\\"');
      return `: "${clean}"`;
    });
    return JSON.parse(repaired);
  }
}

async function extractWithGeminiVision(post) {
  const parts = [
    {
      text: `${buildExtractPrompt()}\n\nPlatform: ${post.platform}\nPublished: ${post.publishedAt}\nSource: ${post.sourceName}\nCaption:\n${post.caption}`,
    },
  ];
  const firstImg = post.mediaUrls?.[0];
  if (firstImg) {
    const imgData = await fetchImageAsBase64(firstImg);
    if (imgData) {
      parts.push({ inline_data: { mime_type: imgData.mimeType, data: imgData.data } });
    }
  }
  const { text, model } = await callGeminiGenerate({ parts, temperature: 0.1, timeoutMs: 25000 });
  const parsed = parseLooseJson(text);
  return { ...parsed, extraction_engine: `gemini-vision (${model})` };
}

function heuristicExtract(post) {
  const text = String(post.caption || "");
  const hasPromoSignal = /offer|deal|discount|promo|save|bogo|1\+1|free|%\s*off|new year|brunch|buffet|feast|bundle|package|خصم|عرض|عروض|مجاناً|تخفيض|باقة|بوكس|١\+١|ريال|sar|sr\s*\d/i.test(text);
  if (!hasPromoSignal) {
    return { is_offer: false, confidence_score: 0.25, extraction_engine: "heuristic-en-ar" };
  }

  const normalized = text.replace(/(\d)[،,](\d{1,2})\b/g, "$1.$2");
  const pctMatch = normalized.match(/(\d{1,2})\s*%\s*(?:off|discount)?|خصم\s*(\d{1,2})\s*[٪%]/i);
  const discountPercent = pctMatch ? Number(pctMatch[1] || pctMatch[2]) : null;
  const priceMatches = [...normalized.matchAll(/(?:SAR|SR|ريال|ر\.س)\s*(\d{1,4}(?:\.\d{1,2})?)|(\d{1,4}(?:\.\d{1,2})?)\s*(?:SAR|SR|ريال|ر\.س)/gi)]
    .map((m) => Number(m[1] || m[2]))
    .filter((n) => n >= 5 && n <= 5000);

  const isService = /clinic|dental|laser|salon|spa|gym|fitness|car wash|massage|cleaning|عيادة|أسنان|تجميل|صالون|سبا|نادي|غسيل/i.test(text);
  const isBogo = /1\+1|bogo|buy 1 get 1|buy one get one|١\+١|واحد\s*\+\s*واحد/i.test(text);
  const isNewYear = /new year|nye|dec(?:ember)?\s*31|رأس السنة/i.test(text);
  const couponMatch = text.match(/(?:code|promo|coupon|كود)\s*[:#]?\s*([A-Z0-9]{4,14})/i);

  const pubDate = post.publishedAt ? new Date(post.publishedAt) : new Date();
  const startAt = pubDate.toISOString().slice(0, 10);
  const endDate = isNewYear
    ? `${pubDate.getUTCFullYear()}-12-31`
    : new Date(pubDate.getTime() + 10 * 86400_000).toISOString().slice(0, 10);

  const titleEn = text.split(/[.\n]/)[0].trim().slice(0, 72);
  let categoryTag = isService ? "Home & Lifestyle" : "Restaurants";
  if (/burger|برجر/i.test(text)) categoryTag = "Restaurants";
  else if (/seafood|fish|بحري/i.test(text)) categoryTag = "Restaurants";
  else if (/\bcaf[eé]\b|coffee|latte|قهوة|كافيه/i.test(text)) categoryTag = "Cafés & Coffee";
  else if (/bakery|cake|dessert|مخبز|حلويات|كيك/i.test(text)) categoryTag = "Bakery & Desserts";
  else if (/dental|أسنان/i.test(text)) categoryTag = "Dental Clinics";
  else if (/laser|skin|ليزر|بشرة/i.test(text)) categoryTag = "Laser & Skin";
  else if (/salon|spa|صالون|سبا/i.test(text)) categoryTag = "Salons & Spa";
  else if (/gym|fitness|نادي/i.test(text)) categoryTag = "Gyms & Fitness";
  else if (/car wash|غسيل/i.test(text)) categoryTag = "Automotive";

  return {
    is_offer: true,
    title_en: titleEn,
    title_ar: titleEn,
    merchant_name: post.sourceName && !/timeout/i.test(post.sourceName) ? post.sourceName : null,
    vertical: isService ? "service" : "food",
    category_tag: categoryTag,
    offer_type: isBogo ? "bogo" : discountPercent ? "percentage_off" : isNewYear ? "seasonal_event" : priceMatches.length ? "fixed_price" : "bundle_meal",
    offer_price_sar: priceMatches[0] || null,
    original_price_sar: priceMatches[1] && priceMatches[1] > (priceMatches[0] || 0) ? priceMatches[1] : null,
    discount_percent: discountPercent,
    coupon_code: couponMatch ? couponMatch[1].toUpperCase() : null,
    start_at: startAt,
    end_at: endDate,
    validity_notes: isNewYear ? `Valid through Dec 31, ${pubDate.getUTCFullYear()}` : "Auto-detected window — verify terms on source post",
    fulfillment: isService ? ["in_branch", "booking"] : ["dine_in"],
    confidence_score: discountPercent || priceMatches.length || isBogo ? 0.82 : 0.68,
    evidence_quote: text.slice(0, 140),
    extraction_engine: "heuristic-en-ar",
  };
}

export async function extractOfferFromPost(post) {
  if (getGeminiConfig().apiKey) {
    try {
      return await extractWithGeminiVision(post);
    } catch (e) {
      console.warn("[VisionExtractor] Gemini fallback to heuristic:", e.message);
    }
  }
  return heuristicExtract(post);
}
