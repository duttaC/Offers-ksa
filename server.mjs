// Jeddah Deals (عروض جدة) — HTTP API Server + Bilingual SPA Host + Internal Daily Cron
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { loadEnv } from "./pipeline/env.mjs";
import { CONFIG, formatAstTimestamp } from "./pipeline/config.mjs";
import { loadDb, saveDb } from "./pipeline/db.mjs";
import { runDailyPipeline } from "./pipeline/run-daily.mjs";
import { extractOfferFromPost } from "./pipeline/vision-extractor.mjs";

loadEnv();

const PORT = Number(process.env.SERVER_PORT || 3080);
const PUBLIC_DIR = path.join(process.cwd(), "public");
let pipelineRunning = false;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
};

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 2_000_000) reject(new Error("Payload too large"));
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

function filterOffers(offers, params) {
  let out = [...offers].filter((o) => o.status !== "quarantined");
  const status = params.get("status");
  if (status && status !== "all") {
    out = out.filter((o) => o.status === status);
  } else {
    // Default view shows LIVE active & upcoming offers only (never expired!)
    out = out.filter((o) => o.status === "active" || o.status === "upcoming");
  }
  const vertical = params.get("vertical");
  if (vertical && vertical !== "all") out = out.filter((o) => o.vertical === vertical);

  // STRICT mathematical price filtering on ACTUAL offerPriceSar — never subjective merchant tier!
  const priceTier = params.get("priceTier");
  if (priceTier && priceTier !== "all") {
    if (priceTier === "1") out = out.filter((o) => o.offerPriceSar !== null && o.offerPriceSar > 0 && o.offerPriceSar < 35);
    else if (priceTier === "2") out = out.filter((o) => o.offerPriceSar !== null && o.offerPriceSar >= 35 && o.offerPriceSar <= 100);
    else if (priceTier === "3") out = out.filter((o) => o.offerPriceSar !== null && o.offerPriceSar > 100 && o.offerPriceSar <= 300);
    else if (priceTier === "4") out = out.filter((o) => o.offerPriceSar !== null && o.offerPriceSar > 300);
    else if (priceTier === "pct") out = out.filter((o) => o.offerPriceSar === null || o.offerPriceSar === undefined);
  }

  const district = params.get("district");
  if (district && district !== "all") out = out.filter((o) => o.district === district);

  const category = params.get("category");
  if (category && category !== "all") out = out.filter((o) => (o.categoryTag || "").toLowerCase() === category.toLowerCase());

  const discountMin = Number(params.get("discountMin") || 0);
  if (discountMin > 0) out = out.filter((o) => (o.discountPercent || 0) >= discountMin);

  const offerType = params.get("offerType");
  if (offerType && offerType !== "all") {
    if (offerType === "bogo") out = out.filter((o) => o.offerType === "bogo" || o.offerType === "free_item" || /1\+1|bogo|buy\s+\d+\s+get|free/i.test(o.titleEn));
    else out = out.filter((o) => o.offerType === offerType);
  }

  if (params.get("endingSoon") === "true") {
    const in10 = new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10);
    const today = new Date().toISOString().slice(0, 10);
    out = out.filter((o) => o.endAt && o.endAt >= today && o.endAt <= in10);
  }

  const source = params.get("source");
  if (source && source !== "all") {
    out = out.filter((o) => (o.sources || []).some((s) => s.platform === source));
  }

  const q = (params.get("q") || "").trim().toLowerCase();
  if (q) {
    out = out.filter((o) =>
      `${o.titleEn} ${o.titleAr} ${o.merchantName} ${o.merchantNameAr} ${o.categoryTag} ${o.district} ${o.districtAr} ${o.couponCode || ""}`
        .toLowerCase()
        .includes(q)
    );
  }

  const sort = params.get("sort") || "ending_soon";
  if (sort === "ending_soon") {
    out.sort((a, b) => (a.endAt || "9999").localeCompare(b.endAt || "9999"));
  } else if (sort === "discount") {
    out.sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0));
  } else if (sort === "price_low") {
    out.sort((a, b) => (a.offerPriceSar ?? 99999) - (b.offerPriceSar ?? 99999));
  } else if (sort === "newest") {
    out.sort((a, b) => (b.discoveredAt || "").localeCompare(a.discoveredAt || ""));
  }
  return out;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;

  try {
    if (pathname === "/api/overview" && req.method === "GET") {
      const db = loadDb();
      const liveOffers = db.offers.filter((o) => o.status === "active" || o.status === "upcoming");
      const catMap = {};
      const srcMap = {};
      for (const o of liveOffers) {
        if (o.categoryTag) catMap[o.categoryTag] = (catMap[o.categoryTag] || 0) + 1;
        for (const s of o.sources || []) {
          srcMap[s.platform] = (srcMap[s.platform] || 0) + 1;
        }
      }
      const categoryCounts = Object.entries(catMap)
        .map(([name, count]) => ({ name, count, vertical: liveOffers.find((o) => o.categoryTag === name)?.vertical || "service" }))
        .sort((a, b) => b.count - a.count);

      const priceCounts = {
        "1": liveOffers.filter((o) => o.offerPriceSar > 0 && o.offerPriceSar < 35).length,
        "2": liveOffers.filter((o) => o.offerPriceSar >= 35 && o.offerPriceSar <= 100).length,
        "3": liveOffers.filter((o) => o.offerPriceSar > 100 && o.offerPriceSar <= 300).length,
        "4": liveOffers.filter((o) => o.offerPriceSar > 300).length,
        "pct": liveOffers.filter((o) => !o.offerPriceSar).length,
      };
      const categories = categoryCounts.map((c) => c.name);
      const districts = CONFIG.districts;
      return sendJson(res, 200, {
        meta: db.meta,
        stats: {
          activeOffers: db.offers.filter((o) => o.status === "active").length,
          upcomingOffers: db.offers.filter((o) => o.status === "upcoming").length,
          totalMerchants: db.merchants.length,
          merchantsWithOffers: db.merchants.filter((m) => m.activeOfferCount > 0).length,
          discoveredHandles: db.discoveredHandles.length,
          sourcesConfigured: db.adapterStatuses.filter((a) => a.status === "healthy" || a.status === "bridge_active").length,
          sourcesTotal: db.adapterStatuses.length,
          foodOffers: liveOffers.filter((o) => o.vertical === "food").length,
          serviceOffers: liveOffers.filter((o) => o.vertical === "service").length,
          fiftyPlus: liveOffers.filter((o) => (o.discountPercent || 0) >= 50).length,
          bogoCount: liveOffers.filter((o) => o.offerType === "bogo" || o.offerType === "free_item").length,
        },
        categories,
        categoryCounts,
        priceCounts,
        sourceCounts: srcMap,
        districts,
        priceTiers: {
          "1": { symbol: "$", label: "Under 35 SAR", hint: "< 35 SAR" },
          "2": { symbol: "$$", label: "35–100 SAR", hint: "35–100 SAR" },
          "3": { symbol: "$$$", label: "101–300 SAR", hint: "101–300 SAR" },
          "4": { symbol: "$$$$", label: "300+ SAR", hint: "300+ SAR" },
          "pct": { symbol: "%", label: "% Off / Perks", hint: "No fixed price" },
        },
        pipelineRunning,
      });
    }

    if (pathname === "/api/offers" && req.method === "GET") {
      const db = loadDb();
      const filtered = filterOffers(db.offers, url.searchParams);
      // Attach coordinates from merchant for map rendering
      const mMap = new Map(db.merchants.map((m) => [m.id, m]));
      const enriched = filtered.map((o) => {
        const m = mMap.get(o.merchantId);
        const fallbackDist = CONFIG.districts.find((d) => d.name === o.district) || CONFIG.districts[9];
        return {
          ...o,
          lat: m?.lat ?? fallbackDist.lat,
          lng: m?.lng ?? fallbackDist.lng,
          rating: m?.rating ?? null,
          merchantSocials: m?.socials || {},
          merchantWebsite: m?.website || null,
        };
      });
      return sendJson(res, 200, { offers: enriched, total: enriched.length });
    }

    if (pathname === "/api/merchants" && req.method === "GET") {
      const db = loadDb();
      const vertical = url.searchParams.get("vertical");
      const category = url.searchParams.get("category");
      const q = (url.searchParams.get("q") || "").trim().toLowerCase();
      const sort = url.searchParams.get("sort") || "offers";
      // STRICT: never show restaurants/businesses with ZERO offers
      const includeEmpty = url.searchParams.get("includeEmpty") === "true";

      let list = [...db.merchants];
      if (!includeEmpty) list = list.filter((m) => (m.activeOfferCount || 0) > 0);
      if (vertical && vertical !== "all") list = list.filter((m) => m.vertical === vertical);
      if (category && category !== "all") {
        list = list.filter((m) => {
          const mOffers = db.offers.filter((o) => o.merchantId === m.id && (o.status === "active" || o.status === "upcoming"));
          return (
            (m.primaryType || "").toLowerCase() === category.toLowerCase() ||
            mOffers.some((o) => (o.categoryTag || "").toLowerCase() === category.toLowerCase())
          );
        });
      }
      if (q) {
        list = list.filter((m) =>
          `${m.nameEn} ${m.nameAr} ${m.primaryType} ${(m.cuisines || []).join(" ")} ${(m.serviceTypes || []).join(" ")} ${m.district} ${m.districtAr}`
            .toLowerCase()
            .includes(q)
        );
      }
      if (sort === "name") {
        list.sort((a, b) => (a.nameEn || "").localeCompare(b.nameEn || ""));
      } else {
        list.sort((a, b) => (b.activeOfferCount || 0) - (a.activeOfferCount || 0) || (b.rating || 0) - (a.rating || 0));
      }

      const enriched = list.map((m) => {
        const mOffers = db.offers.filter((o) => o.merchantId === m.id && (o.status === "active" || o.status === "upcoming"));
        const maxDiscount = Math.max(0, ...mOffers.map((o) => o.discountPercent || 0));
        const minPrice = mOffers.map((o) => o.offerPriceSar).filter((n) => typeof n === "number" && n > 0).sort((a, b) => a - b)[0] ?? null;
        const logoUrl = mOffers.find((o) => o.imageUrl)?.imageUrl || null;
        return { ...m, maxDiscount, minPrice, logoUrl, offers: mOffers };
      });
      return sendJson(res, 200, { merchants: enriched, total: enriched.length });
    }

    if (pathname === "/api/admin/health" && req.method === "GET") {
      const db = loadDb();
      return sendJson(res, 200, {
        meta: db.meta,
        adapterStatuses: db.adapterStatuses,
        ingestionRuns: db.ingestionRuns,
        discoveredHandles: db.discoveredHandles.slice(0, 40),
        quarantinedOffers: db.offers.filter((o) => o.status === "quarantined"),
        pipelineRunning,
        dailyBudgetUsd: CONFIG.dailyBudgetUsd,
      });
    }

    if (pathname === "/api/admin/run-pipeline" && req.method === "POST") {
      if (pipelineRunning) {
        return sendJson(res, 409, { error: "Pipeline run already in progress." });
      }
      pipelineRunning = true;
      runDailyPipeline({ fast: true, skipWebsites: true })
        .catch((err) => console.error("[Pipeline Error]", err))
        .finally(() => {
          pipelineRunning = false;
        });
      return sendJson(res, 202, { started: true, message: "Pipeline started in background." });
    }

    if (pathname === "/api/submit-offer" && req.method === "POST") {
      const body = await parseBody(req);
      const { postUrl = "", platform = "snapchat", merchantName = "", caption = "", imageUrl = "" } = body;
      if (!caption && !postUrl) {
        return sendJson(res, 400, { error: "Please provide an offer link or description." });
      }
      const post = {
        id: `sub-${Date.now()}`,
        platform,
        sourceName: merchantName || platform,
        postUrl: postUrl || "#",
        caption: `${merchantName ? merchantName + ": " : ""}${caption || postUrl}`,
        mediaUrls: imageUrl ? [imageUrl] : [],
        publishedAt: new Date().toISOString(),
      };
      const ex = await extractOfferFromPost(post);
      const db = loadDb();
      const offer = {
        id: post.id,
        merchantId: null,
        merchantName: merchantName || ex.merchant_name || "Submitted Jeddah Business",
        merchantNameAr: merchantName || ex.merchant_name || "منشأة في جدة",
        vertical: ex.vertical || "food",
        categoryTag: ex.category_tag || "Submitted Deal",
        priceTier: 2,
        district: "Al Rawdah",
        districtAr: "الروضة",
        titleEn: ex.title_en || caption.slice(0, 70) || "Submitted Offer",
        titleAr: ex.title_ar || ex.title_en || caption.slice(0, 70) || "عرض مضاف",
        offerType: ex.offer_type || "bundle_meal",
        offerPriceSar: ex.offer_price_sar || null,
        originalPriceSar: ex.original_price_sar || null,
        discountPercent: ex.discount_percent || null,
        couponCode: ex.coupon_code || null,
        startAt: ex.start_at || new Date().toISOString().slice(0, 10),
        endAt: ex.end_at || null,
        datePrecision: ex.end_at ? "inferred" : "ongoing_ttl",
        validityNotes: ex.validity_notes || "Submitted via link bridge — auto-parsed",
        fulfillment: ex.fulfillment || ["in_branch"],
        status: "active",
        confidenceScore: ex.confidence_score || 0.8,
        extractionEngine: ex.extraction_engine,
        imageUrl: imageUrl || null,
        sources: [{ platform, url: postUrl || "#", label: platform === "snapchat" ? "Snapchat Bridge" : post.sourceName }],
        dataOrigin: "submitted_link",
        accentA: "#0E7C7B",
        accentB: "#084D4C",
        discoveredAt: new Date().toISOString(),
      };
      db.submittedItems.push(post);
      db.offers.unshift(offer);
      saveDb(db);
      return sendJson(res, 201, { ok: true, offer });
    }

    const reportMatch = pathname.match(/^\/api\/offers\/([^/]+)\/report-expired$/);
    if (reportMatch && req.method === "POST") {
      const id = decodeURIComponent(reportMatch[1]);
      const db = loadDb();
      const target = db.offers.find((o) => o.id === id);
      if (!target) return sendJson(res, 404, { error: "Offer not found" });
      target.reportedExpiredCount = (target.reportedExpiredCount || 0) + 1;
      if (target.reportedExpiredCount >= 3) target.status = "expired";
      saveDb(db);
      return sendJson(res, 200, { ok: true, reportedExpiredCount: target.reportedExpiredCount, status: target.status });
    }

    // Static assets
    let filePath = path.join(PUBLIC_DIR, pathname === "/" ? "index.html" : pathname);
    if (!filePath.startsWith(PUBLIC_DIR)) {
      res.writeHead(403);
      return res.end("Forbidden");
    }
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(PUBLIC_DIR, "index.html");
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    console.error("[Server Error]", err);
    sendJson(res, 500, { error: err.message });
  }
});

// Built-in zero-intervention internal scheduler (04:00 & 12:00 Asia/Riyadh)
if (process.env.ENABLE_INTERNAL_CRON !== "false") {
  const cronHours = (process.env.CRON_HOURS_AST || "4,12").split(",").map((n) => Number(n.trim()));
  let lastTriggerKey = "";
  setInterval(() => {
    const now = new Date();
    const astHour = Number(
      new Intl.DateTimeFormat("en-GB", { timeZone: CONFIG.timezone, hour: "2-digit", hour12: false }).format(now)
    );
    const astDay = now.toISOString().slice(0, 10);
    const key = `${astDay}-${astHour}`;
    if (cronHours.includes(astHour) && lastTriggerKey !== key && !pipelineRunning) {
      lastTriggerKey = key;
      console.log(`[Cron] Triggering scheduled daily run at ${formatAstTimestamp(now)}`);
      pipelineRunning = true;
      runDailyPipeline().finally(() => {
        pipelineRunning = false;
      });
    }
  }, 60_000);
}

server.listen(PORT, () => {
  console.log(`\nJeddah Deals (عروض جدة) running at http://localhost:${PORT}`);
  console.log(`Admin Pipeline Health:          http://localhost:${PORT}/#admin`);
});
