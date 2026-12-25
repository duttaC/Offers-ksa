import { CONFIG, nearestDistrict, slugify } from "../config.mjs";

const UA = "JeddahDealsAggregator/1.0 (+https://jeddahdeals.local)";

function inferPriceTier(vertical, primaryType, cuisine = "") {
  const s = `${primaryType} ${cuisine}`.toLowerCase();
  if (vertical === "food") {
    if (/fast_food|fast food|burger|fried|shawarma|broast|juice|bakery|donuts/.test(s)) return 1;
    if (/fine|steak|sushi|japanese|french|seafood_lounge/.test(s)) return 3;
    return 2;
  }
  if (/car wash|laundry|barber/.test(s)) return 1;
  if (/dental|derma|clinic|spa|gym|fitness/.test(s)) return 3;
  return 2;
}

function normalizeCuisines(raw = "", primaryType = "") {
  const list = String(raw || "")
    .split(/[;,]/)
    .map((x) => x.trim().replace(/_/g, " "))
    .filter(Boolean)
    .map((x) => x.replace(/\b\w/g, (c) => c.toUpperCase()));
  if (list.length) return [...new Set(list)].slice(0, 3);
  if (/caf[eé]/i.test(primaryType)) return ["Coffee & Tea"];
  if (/bakery/i.test(primaryType)) return ["Bakery & Desserts"];
  if (/fast food/i.test(primaryType)) return ["Fast Food"];
  return ["International"];
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function fetchJeddahDirectoryFromOSM({ fast = false } = {}) {
  const { west, north, east, south } = CONFIG.bbox;
  const queries = fast ? CONFIG.directoryQueries.slice(0, 4) : CONFIG.directoryQueries;
  const merchants = [];
  const seen = new Set();
  const errors = [];

  for (const dq of queries) {
    try {
      const url =
        `https://nominatim.openstreetmap.org/search?` +
        `q=${encodeURIComponent(dq.q + " Jeddah")}` +
        `&format=json&addressdetails=1&extratags=1&namedetails=1` +
        `&bounded=1&viewbox=${west},${north},${east},${south}` +
        `&limit=${dq.limit}`;

      const res = await fetch(url, {
        headers: { "User-Agent": UA, Accept: "application/json" },
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) {
        errors.push(`Nominatim ${dq.q}: HTTP ${res.status}`);
        continue;
      }
      const items = await res.json();
      for (const it of items) {
        const nameEn = it.namedetails?.["name:en"] || it.name || "";
        const nameAr = it.namedetails?.["name:ar"] || nameEn;
        if (!nameEn || nameEn.length < 2) continue;

        const key = `${slugify(nameEn)}_${Math.round(Number(it.lat) * 100)}_${Math.round(Number(it.lon) * 100)}`;
        if (seen.has(key)) continue;
        seen.add(key);

        const lat = Number(it.lat);
        const lng = Number(it.lon);
        const dist = nearestDistrict(lat, lng);
        const et = it.extratags || {};
        const cleanHandle = (val, rx) => {
          const s = String(val || "").trim();
          const m = s.match(rx);
          return (m ? m[1] : s).replace(/^@+/, "").replace(/\/+$/, "").split("?")[0];
        };
        const socials = {};
        if (et["contact:instagram"] || et.instagram) {
          socials.instagram = cleanHandle(et["contact:instagram"] || et.instagram, /instagram\.com\/([^/?#]+)/i);
        }
        if (et["contact:facebook"] || et.facebook) {
          socials.facebook = cleanHandle(et["contact:facebook"] || et.facebook, /facebook\.com\/([^/?#]+)/i);
        }
        if (et["contact:twitter"] || et.twitter) {
          socials.x = cleanHandle(et["contact:twitter"] || et.twitter, /(?:twitter|x)\.com\/([^/?#]+)/i);
        }
        if (et["contact:tiktok"]) socials.tiktok = cleanHandle(et["contact:tiktok"], /tiktok\.com\/@?([^/?#]+)/i);
        if (et["contact:snapchat"]) socials.snapchat = cleanHandle(et["contact:snapchat"], /snapchat\.com\/add\/([^/?#]+)/i);

        const cuisines = dq.vertical === "food" ? normalizeCuisines(et.cuisine, dq.primaryType) : [];
        const serviceTypes = dq.vertical === "service" ? [dq.primaryType] : [];

        merchants.push({
          id: `osm-${it.osm_id}`,
          slug: slugify(nameEn),
          nameEn,
          nameAr,
          vertical: dq.vertical,
          primaryType: dq.primaryType,
          cuisines,
          serviceTypes,
          priceTier: inferPriceTier(dq.vertical, dq.primaryType, et.cuisine || ""),
          rating: null,
          reviewCount: 0,
          district: dist.name,
          districtAr: dist.nameAr,
          address: it.display_name?.split(",").slice(0, 3).join(", ") || `${dist.name}, Jeddah`,
          lat,
          lng,
          phone: et.phone || et["contact:phone"] || null,
          website: et.website || et["contact:website"] || null,
          openingHours: et.opening_hours || null,
          socials,
          directorySource: "openstreetmap",
          lastSyncedAt: new Date().toISOString(),
        });
      }
      // Respect Nominatim 1 req/sec policy
      await sleep(1050);
    } catch (err) {
      errors.push(`Nominatim ${dq.q}: ${err.message}`);
    }
  }

  return {
    platform: "osm_directory",
    status: merchants.length > 0 ? "healthy" : errors.length ? "error" : "empty",
    merchants,
    itemsFetched: merchants.length,
    errors,
    estimatedCostUsd: 0,
  };
}
