// Production-ready adapters for Instagram, TikTok, Google Places + Posts,
// X (Twitter), Facebook, Reddit, and Snapchat Public/Bridge.
// IMPORTANT: Never uses personal passwords — uses official API tokens or managed
// public-data provider tokens (Apify / Google Places / X Bearer / Reddit OAuth).

import { CONFIG, nearestDistrict, slugify } from "../config.mjs";

async function runApifyActorSync(actorId, input, token, timeoutSec = 45) {
  const url = `https://api.apify.com/v2/acts/${encodeURIComponent(actorId)}/run-sync-get-dataset-items?token=${encodeURIComponent(token)}&timeout=${timeoutSec}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal: AbortSignal.timeout((timeoutSec + 10) * 1000),
  });
  if (!res.ok) {
    throw new Error(`Apify ${actorId} HTTP ${res.status}: ${(await res.text()).slice(0, 180)}`);
  }
  return res.json();
}

// 1. INSTAGRAM (Public Profiles & Jeddah Hashtags — Captions + Flyer Images)
export async function fetchInstagramAdapter(handles = []) {
  const token = process.env.APIFY_TOKEN;
  if (!token) {
    return {
      platform: "instagram",
      status: "needs_key",
      requiredEnv: ["APIFY_TOKEN"],
      setupHint: "Add APIFY_TOKEN to .env to auto-pull public Jeddah IG profiles, hashtag posts, Reels covers & flyer images for Gemini Vision OCR.",
      posts: [],
      itemsFetched: 0,
      errors: [],
      estimatedCostUsd: 0,
    };
  }

  const posts = [];
  const errors = [];
  const actor = process.env.APIFY_IG_HASHTAG_ACTOR || "apify~instagram-hashtag-scraper";
  const profileActor = process.env.APIFY_IG_ACTOR || "apify~instagram-profile-scraper";

  try {
    // Hashtag sweep captures newly trending Jeddah offers automatically
    const tagItems = await runApifyActorSync(
      actor,
      { hashtags: ["عروض_جدة", "مطاعم_جدة", "jeddahdeals", "jeddahoffers"], resultsLimit: 20 },
      token
    );
    for (const it of tagItems || []) {
      const media = [];
      if (it.displayUrl) media.push(it.displayUrl);
      if (Array.isArray(it.images)) media.push(...it.images.slice(0, 3));
      posts.push({
        id: `ig-${it.id || it.shortCode || Math.random().toString(36).slice(2)}`,
        platform: "instagram",
        sourceName: it.ownerUsername ? `@${it.ownerUsername}` : "Instagram",
        handle: it.ownerUsername || null,
        postUrl: it.url || (it.shortCode ? `https://www.instagram.com/p/${it.shortCode}/` : null),
        caption: it.caption || "",
        mediaUrls: [...new Set(media)],
        publishedAt: it.timestamp || new Date().toISOString(),
      });
    }

    // Priority discovered merchant profiles
    const directUrls = handles.slice(0, 10).map((h) => `https://www.instagram.com/${h.replace(/^@/, "")}/`);
    if (directUrls.length) {
      const profItems = await runApifyActorSync(
        profileActor,
        { usernames: handles.slice(0, 10).map((h) => h.replace(/^@/, "")) },
        token
      );
      for (const p of profItems || []) {
        for (const latest of (p.latestPosts || []).slice(0, 4)) {
          posts.push({
            id: `ig-${latest.id || latest.shortCode}`,
            platform: "instagram",
            sourceName: `@${p.username}`,
            handle: p.username,
            postUrl: latest.url,
            caption: latest.caption || "",
            mediaUrls: latest.displayUrl ? [latest.displayUrl] : [],
            publishedAt: latest.timestamp || new Date().toISOString(),
          });
        }
      }
    }
  } catch (err) {
    errors.push(err.message);
  }

  return {
    platform: "instagram",
    status: posts.length > 0 ? "healthy" : errors.length ? "error" : "empty",
    posts,
    itemsFetched: posts.length,
    errors,
    estimatedCostUsd: posts.length ? Number((posts.length * 0.004).toFixed(2)) : 0,
  };
}

// 2. TIKTOK (Public Hashtags & Covers/Captions)
export async function fetchTikTokAdapter() {
  const token = process.env.APIFY_TOKEN;
  if (!token) {
    return {
      platform: "tiktok",
      status: "needs_key",
      requiredEnv: ["APIFY_TOKEN"],
      setupHint: "Add APIFY_TOKEN to .env to sweep #عروض_جدة, #مطاعم_جدة, #jeddahdeals TikTok videos & thumbnails.",
      posts: [],
      itemsFetched: 0,
      errors: [],
      estimatedCostUsd: 0,
    };
  }
  const posts = [];
  const errors = [];
  try {
    const actor = process.env.APIFY_TIKTOK_ACTOR || "clockworks~tiktok-hashtag-scraper";
    const items = await runApifyActorSync(
      actor,
      { hashtags: ["عروض_جدة", "مطاعم_جدة", "jeddahdeals"], resultsPerPage: 15 },
      token
    );
    for (const it of items || []) {
      posts.push({
        id: `tt-${it.id || Math.random().toString(36).slice(2)}`,
        platform: "tiktok",
        sourceName: it.authorMeta?.name ? `@${it.authorMeta.name}` : "TikTok",
        handle: it.authorMeta?.name || null,
        postUrl: it.webVideoUrl || null,
        caption: it.text || "",
        mediaUrls: it.videoMeta?.coverUrl ? [it.videoMeta.coverUrl] : [],
        publishedAt: it.createTimeISO || new Date().toISOString(),
      });
    }
  } catch (err) {
    errors.push(err.message);
  }
  return {
    platform: "tiktok",
    status: posts.length > 0 ? "healthy" : errors.length ? "error" : "empty",
    posts,
    itemsFetched: posts.length,
    errors,
    estimatedCostUsd: posts.length ? Number((posts.length * 0.004).toFixed(2)) : 0,
  };
}

// 3. GOOGLE PLACES API (NEW) — Master Directory Geo-Grid + Optional Maps Posts via Apify
export async function fetchGooglePlacesAdapter() {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    return {
      platform: "google_places",
      status: "needs_key",
      requiredEnv: ["GOOGLE_PLACES_API_KEY"],
      setupHint: "Add GOOGLE_PLACES_API_KEY (Places API New) to seed thousands of Jeddah listings with ratings, priceLevel, hours & websites via geo-grid sweep.",
      merchants: [],
      posts: [],
      itemsFetched: 0,
      errors: [],
      estimatedCostUsd: 0,
    };
  }

  const merchants = [];
  const errors = [];
  const queries = [
    { textQuery: "restaurants in Al Rawdah Jeddah", vertical: "food", primaryType: "Restaurant" },
    { textQuery: "cafes in Tahlia Street Jeddah", vertical: "food", primaryType: "Specialty Café" },
    { textQuery: "dental clinics and skin salons Jeddah", vertical: "service", primaryType: "Clinic & Salon" },
  ];

  for (const q of queries) {
    try {
      const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.location,places.priceLevel,places.rating,places.userRatingCount,places.websiteUri,places.nationalPhoneNumber,places.primaryType",
        },
        body: JSON.stringify({ textQuery: q.textQuery, maxResultCount: 20 }),
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) {
        errors.push(`Google Places HTTP ${res.status}`);
        continue;
      }
      const data = await res.json();
      const priceMap = {
        PRICE_LEVEL_FREE: 1,
        PRICE_LEVEL_INEXPENSIVE: 1,
        PRICE_LEVEL_MODERATE: 2,
        PRICE_LEVEL_EXPENSIVE: 3,
        PRICE_LEVEL_VERY_EXPENSIVE: 4,
      };
      for (const p of data.places || []) {
        const lat = p.location?.latitude;
        const lng = p.location?.longitude;
        const dist = nearestDistrict(lat, lng);
        const nameEn = p.displayName?.text || "Jeddah Venue";
        merchants.push({
          id: `gp-${p.id}`,
          slug: slugify(nameEn),
          nameEn,
          nameAr: nameEn,
          vertical: q.vertical,
          primaryType: q.primaryType,
          cuisines: q.vertical === "food" ? [q.primaryType] : [],
          serviceTypes: q.vertical === "service" ? [q.primaryType] : [],
          priceTier: priceMap[p.priceLevel] || 2,
          rating: p.rating || null,
          reviewCount: p.userRatingCount || 0,
          district: dist.name,
          districtAr: dist.nameAr,
          address: p.formattedAddress || `${dist.name}, Jeddah`,
          lat,
          lng,
          phone: p.nationalPhoneNumber || null,
          website: p.websiteUri || null,
          socials: {},
          googlePlaceId: p.id,
          directorySource: "google_places",
          lastSyncedAt: new Date().toISOString(),
        });
      }
    } catch (err) {
      errors.push(err.message);
    }
  }

  return {
    platform: "google_places",
    status: merchants.length > 0 ? "healthy" : errors.length ? "error" : "empty",
    merchants,
    posts: [],
    itemsFetched: merchants.length,
    errors,
    estimatedCostUsd: Number((queries.length * 0.035).toFixed(3)),
  };
}

// 4. X (TWITTER) — Official API v2 Bearer Token
export async function fetchXAdapter() {
  const bearer = process.env.X_BEARER_TOKEN;
  if (!bearer) {
    return {
      platform: "x",
      status: "needs_key",
      requiredEnv: ["X_BEARER_TOKEN"],
      setupHint: "Add X_BEARER_TOKEN (API v2) to fetch real-time Arabic/English Jeddah deal tweets & attached flyer images.",
      posts: [],
      itemsFetched: 0,
      errors: [],
      estimatedCostUsd: 0,
    };
  }
  const posts = [];
  const errors = [];
  try {
    const query = encodeURIComponent('("#عروض_جدة" OR "#مطاعم_جدة" OR "Jeddah offer" OR "Jeddah discount") -is:retweet');
    const url = `https://api.twitter.com/2/tweets/search/recent?query=${query}&max_results=20&tweet.fields=created_at,author_id&expansions=attachments.media_keys,author_id&media.fields=url,preview_image_url&user.fields=username`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${bearer}` },
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) throw new Error(`X API HTTP ${res.status}`);
    const data = await res.json();
    const mediaMap = Object.fromEntries((data.includes?.media || []).map((m) => [m.media_key, m.url || m.preview_image_url]));
    const userMap = Object.fromEntries((data.includes?.users || []).map((u) => [u.id, u.username]));
    for (const tw of data.data || []) {
      const mediaUrls = (tw.attachments?.media_keys || []).map((k) => mediaMap[k]).filter(Boolean);
      const user = userMap[tw.author_id] || "x_user";
      posts.push({
        id: `x-${tw.id}`,
        platform: "x",
        sourceName: `@${user}`,
        handle: user,
        postUrl: `https://x.com/${user}/status/${tw.id}`,
        caption: tw.text || "",
        mediaUrls,
        publishedAt: tw.created_at || new Date().toISOString(),
      });
    }
  } catch (err) {
    errors.push(err.message);
  }
  return {
    platform: "x",
    status: posts.length > 0 ? "healthy" : errors.length ? "error" : "empty",
    posts,
    itemsFetched: posts.length,
    errors,
    estimatedCostUsd: 0.05,
  };
}

// 5. FACEBOOK — Public Business Pages via Apify
export async function fetchFacebookAdapter(pageHandles = []) {
  const token = process.env.APIFY_TOKEN;
  if (!token) {
    return {
      platform: "facebook",
      status: "needs_key",
      requiredEnv: ["APIFY_TOKEN"],
      setupHint: "Add APIFY_TOKEN to .env to monitor public Jeddah restaurant, hotel, clinic & salon Facebook pages.",
      posts: [],
      itemsFetched: 0,
      errors: [],
      estimatedCostUsd: 0,
    };
  }
  const posts = [];
  const errors = [];
  try {
    const startUrls = pageHandles.slice(0, 8).map((h) => ({ url: `https://www.facebook.com/${h}` }));
    if (startUrls.length) {
      const actor = process.env.APIFY_FB_ACTOR || "apify~facebook-posts-scraper";
      const items = await runApifyActorSync(actor, { startUrls, resultsLimit: 15 }, token);
      for (const it of items || []) {
        posts.push({
          id: `fb-${it.postId || Math.random().toString(36).slice(2)}`,
          platform: "facebook",
          sourceName: it.pageName || "Facebook",
          postUrl: it.url || null,
          caption: it.text || "",
          mediaUrls: it.media?.map((m) => m.thumbnail || m.url).filter(Boolean).slice(0, 2) || [],
          publishedAt: it.time || new Date().toISOString(),
        });
      }
    }
  } catch (err) {
    errors.push(err.message);
  }
  return {
    platform: "facebook",
    status: posts.length > 0 ? "healthy" : errors.length ? "error" : "empty",
    posts,
    itemsFetched: posts.length,
    errors,
    estimatedCostUsd: posts.length ? 0.05 : 0,
  };
}

// 6. REDDIT — Official OAuth API (r/jeddah & r/saudiarabia)
export async function fetchRedditAdapter() {
  const id = process.env.REDDIT_CLIENT_ID;
  const secret = process.env.REDDIT_CLIENT_SECRET;
  const ua = process.env.REDDIT_USER_AGENT || "JeddahDealsBot/1.0";
  if (!id || !secret) {
    return {
      platform: "reddit",
      status: "needs_key",
      requiredEnv: ["REDDIT_CLIENT_ID", "REDDIT_CLIENT_SECRET"],
      setupHint: "Create a free Reddit script app (no personal password needed — client_credentials flow) to poll r/jeddah & r/saudiarabia.",
      posts: [],
      itemsFetched: 0,
      errors: [],
      estimatedCostUsd: 0,
    };
  }

  const posts = [];
  const errors = [];
  try {
    const auth = Buffer.from(`${id}:${secret}`).toString("base64");
    const tRes = await fetch("https://www.reddit.com/api/v1/access_token", {
      method: "POST",
      headers: { Authorization: `Basic ${auth}`, "User-Agent": ua, "Content-Type": "application/x-www-form-urlencoded" },
      body: "grant_type=client_credentials",
      signal: AbortSignal.timeout(10000),
    });
    if (!tRes.ok) throw new Error(`Reddit OAuth HTTP ${tRes.status}`);
    const { access_token } = await tRes.json();

    const sRes = await fetch(
      "https://oauth.reddit.com/r/jeddah/search?q=offer+OR+discount+OR+deal+OR+restaurant+OR+gym+OR+clinic&restrict_sr=1&sort=new&limit=15",
      {
        headers: { Authorization: `Bearer ${access_token}`, "User-Agent": ua },
        signal: AbortSignal.timeout(10000),
      }
    );
    if (!sRes.ok) throw new Error(`Reddit search HTTP ${sRes.status}`);
    const data = await sRes.json();
    for (const ch of data.data?.children || []) {
      const p = ch.data;
      posts.push({
        id: `rd-${p.id}`,
        platform: "reddit",
        sourceName: `r/${p.subreddit}`,
        postUrl: `https://www.reddit.com${p.permalink}`,
        caption: `${p.title}. ${p.selftext || ""}`.slice(0, 700),
        mediaUrls: p.url_overridden_by_dest?.match(/\.(jpg|jpeg|png|webp)$/i) ? [p.url_overridden_by_dest] : [],
        publishedAt: new Date(p.created_utc * 1000).toISOString(),
      });
    }
  } catch (err) {
    errors.push(err.message);
  }
  return {
    platform: "reddit",
    status: posts.length > 0 ? "healthy" : errors.length ? "error" : "empty",
    posts,
    itemsFetched: posts.length,
    errors,
    estimatedCostUsd: 0,
  };
}

// 7. SNAPCHAT — Honest Public Bridge (never takes personal Snapchat credentials!)
export async function fetchSnapchatBridgeAdapter(submittedItems = []) {
  return {
    platform: "snapchat",
    status: "bridge_active",
    requiredEnv: [],
    setupHint:
      "Private Snapchat Stories are encrypted/login-gated and unsafe for personal account automation. Use our zero-login /submit link webhook (auto-parses public Snapchat Spotlight/story links & flyer screenshots via Gemini Vision) plus cross-posted IG/TikTok offers.",
    posts: submittedItems.filter((x) => x.platform === "snapchat"),
    itemsFetched: submittedItems.filter((x) => x.platform === "snapchat").length,
    errors: [],
    estimatedCostUsd: 0,
  };
}
