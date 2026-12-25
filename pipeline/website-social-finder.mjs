// Live zero-key website crawler: visits merchant websites to auto-discover
// official Instagram, TikTok, X, Facebook, and Snapchat links + promo images!

const UA = "Mozilla/5.0 (compatible; JeddahDealsBot/1.0; +https://jeddahdeals.local)";

function extractSocialLinks(html) {
  const socials = {};
  const patterns = [
    ["instagram", /https?:\/\/(?:www\.)?instagram\.com\/([a-zA-Z0-9._]{2,35})\/?/i],
    ["tiktok", /https?:\/\/(?:www\.)?tiktok\.com\/@([a-zA-Z0-9._]{2,35})\/?/i],
    ["x", /https?:\/\/(?:www\.)?(?:twitter|x)\.com\/([a-zA-Z0-9_]{2,30})\/?/i],
    ["facebook", /https?:\/\/(?:www\.)?facebook\.com\/([a-zA-Z0-9._-]{2,50})\/?/i],
    ["snapchat", /https?:\/\/(?:www\.)?snapchat\.com\/add\/([a-zA-Z0-9._-]{2,35})\/?/i],
  ];
  for (const [platform, rx] of patterns) {
    const m = html.match(rx);
    if (m && m[1] && !/^(sharer|intent|share|home|explore|p|reel|login)$/i.test(m[1])) {
      socials[platform] = m[1];
    }
  }
  return socials;
}

function decodeEntities(s = "") {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'");
}

function extractPromoSnippet(html) {
  const clean = decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
  );

  const m = clean.match(/(?:offer|deal|discount|promo|special|save|%\s*off|عرض|خصم|تخفيض|باقة|مجاناً).{0,160}/i);
  const ogImg = html.match(/property="og:image"\s+content="([^"]+)"/i)?.[1] || null;
  return {
    promoText: m ? m[0].trim() : null,
    ogImage: ogImg,
  };
}

export async function discoverSocialsFromWebsites(merchants, { maxSites = 8 } = {}) {
  const candidates = merchants.filter((m) => m.website && /^https?:\/\//i.test(m.website)).slice(0, maxSites);
  let sitesVisited = 0;
  let handlesFound = 0;
  const promoPosts = [];

  for (const merchant of candidates) {
    try {
      const res = await fetch(merchant.website, {
        headers: { "User-Agent": UA },
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) continue;
      sitesVisited++;
      const html = await res.text();
      const found = extractSocialLinks(html);
      for (const [plat, handle] of Object.entries(found)) {
        if (!merchant.socials) merchant.socials = {};
        if (!merchant.socials[plat]) {
          merchant.socials[plat] = handle;
          handlesFound++;
        }
      }
      const { promoText, ogImage } = extractPromoSnippet(html);
      if (promoText) {
        promoPosts.push({
          id: `web-${merchant.id}`,
          platform: "web",
          sourceName: merchant.nameEn,
          merchantId: merchant.id,
          postUrl: merchant.website,
          caption: `${merchant.nameEn} website promo: ${promoText}`,
          mediaUrls: ogImage ? [ogImage] : [],
          publishedAt: new Date().toISOString(),
        });
      }
    } catch {
      // Unreachable merchant site — skip silently
    }
  }

  return { sitesVisited, handlesFound, promoPosts };
}
