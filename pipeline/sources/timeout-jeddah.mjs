// Live zero-key ingestion from TimeOut Jeddah RSS feed + public article parsing
// Extracts real Jeddah restaurants, venues, dates, hero images, and @instagram handles!

const UA = "Mozilla/5.0 (compatible; JeddahDealsBot/1.0; +https://jeddahdeals.local)";

function decodeEntities(str = "") {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#8217;|&#x2019;/g, "'")
    .replace(/&#8216;|&#x2018;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8211;|&#8212;/g, "–")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseRssItems(xml) {
  const items = [];
  const matches = xml.match(/<item>[\s\S]*?<\/item>/gi) || [];
  for (const block of matches) {
    const get = (tag) => {
      const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
      return m ? decodeEntities(m[1]) : "";
    };
    const imgMatch =
      block.match(/media:content[^>]+url="([^"]+)"/i) ||
      block.match(/enclosure[^>]+url="([^"]+)"/i) ||
      block.match(/<img[^>]+src="([^"]+)"/i);

    items.push({
      title: get("title"),
      link: get("link"),
      pubDate: get("pubDate"),
      description: get("description"),
      imageUrl: imgMatch ? imgMatch[1] : null,
    });
  }
  return items;
}

function extractHandlesAndOffers(html) {
  const handles = new Set();
  const igRegex = /(?:instagram\.com\/|@)([a-zA-Z0-9._]{3,30})/g;
  let m;
  while ((m = igRegex.exec(html)) !== null) {
    const h = m[1].replace(/[.,)]+$/, "");
    if (!/^(p|reel|stories|explore|timeoutjeddah|accounts|share|media)$/i.test(h) && !h.includes("timeout")) {
      handles.add(h);
    }
  }
  const ogImg = html.match(/property="og:image"\s+content="([^"]+)"/i)?.[1] || null;
  const priceHits = [...html.matchAll(/(?:SAR|SR|ريال)\s*(\d{2,4})|(\d{2,4})\s*(?:SAR|SR|ريال)/gi)]
    .map((x) => Number(x[1] || x[2]))
    .filter((n) => n >= 15 && n <= 5000);

  return {
    handles: [...handles].slice(0, 12),
    ogImage: ogImg,
    priceHits: [...new Set(priceHits)].slice(0, 6),
  };
}

export async function fetchTimeoutJeddahFeed({ maxArticles = 5 } = {}) {
  const posts = [];
  const discoveredHandles = [];
  const errors = [];

  try {
    const res = await fetch("https://www.timeoutjeddah.com/feed", {
      headers: { "User-Agent": UA, Accept: "application/rss+xml, text/xml" },
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) {
      return {
        platform: "timeout_jeddah",
        status: "error",
        posts: [],
        discoveredHandles: [],
        itemsFetched: 0,
        errors: [`HTTP ${res.status}`],
        estimatedCostUsd: 0,
      };
    }

    const xml = await res.text();
    const rssItems = parseRssItems(xml);

    // Prioritize food, dining, offers, deals, brunch, weekend, restaurant articles
    const ranked = rssItems.filter((it) =>
      /restaurant|food|drink|eat|cafe|coffee|brunch|buffet|offer|deal|discount|feast|dinner|lunch|spa|gym|hotel|new year|weekend|things to do/i.test(
        `${it.title} ${it.description}`
      )
    );
    const chosen = (ranked.length ? ranked : rssItems).slice(0, maxArticles);

    for (const item of chosen) {
      let handles = [];
      let imageUrl = item.imageUrl;
      let priceHits = [];
      try {
        const aRes = await fetch(item.link, {
          headers: { "User-Agent": UA },
          signal: AbortSignal.timeout(8000),
        });
        if (aRes.ok) {
          const html = await aRes.text();
          const ex = extractHandlesAndOffers(html);
          handles = ex.handles;
          priceHits = ex.priceHits;
          if (!imageUrl && ex.ogImage) imageUrl = ex.ogImage;
          for (const h of handles) {
            discoveredHandles.push({ platform: "instagram", handle: h, discoveredFrom: item.link });
          }
        }
      } catch {
        // Keep RSS summary even if article page times out
      }

      posts.push({
        id: `toj-${Buffer.from(item.link).toString("base64url").slice(0, 16)}`,
        platform: "web",
        sourceName: "TimeOut Jeddah",
        postUrl: item.link,
        caption: `${item.title}. ${item.description}${priceHits.length ? ` Prices mentioned: ${priceHits.map((p) => `${p} SAR`).join(", ")}.` : ""}`,
        mediaUrls: imageUrl ? [imageUrl] : [],
        publishedAt: item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString(),
        mentionedHandles: handles,
        priceHintsSar: priceHits,
      });
    }
  } catch (err) {
    errors.push(err.message);
  }

  return {
    platform: "timeout_jeddah",
    status: posts.length > 0 ? "healthy" : errors.length ? "error" : "empty",
    posts,
    discoveredHandles,
    itemsFetched: posts.length,
    errors,
    estimatedCostUsd: 0,
  };
}
