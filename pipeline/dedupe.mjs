// Cross-platform offer deduplication (merges identical flyers/offers posted on
// IG, TikTok, X, Google, Web into ONE offer card with multiple verified source chips!)

function tokenize(str = "") {
  return new Set(
    String(str)
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 3)
  );
}

function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const w of a) if (b.has(w)) inter++;
  return inter / (a.size + b.size - inter);
}

export function deduplicateOffers(offers) {
  const merged = [];
  let dedupedCount = 0;

  for (const offer of offers) {
    const tokens = tokenize(`${offer.merchantName} ${offer.titleEn}`);
    const match = merged.find((existing) => {
      const sameMerchant =
        existing.merchantId && offer.merchantId && existing.merchantId === offer.merchantId;
      const samePrice =
        existing.offerPriceSar && offer.offerPriceSar && existing.offerPriceSar === offer.offerPriceSar;
      const sameDiscount =
        existing.discountPercent && offer.discountPercent && existing.discountPercent === offer.discountPercent;
      const sim = jaccard(tokenize(`${existing.merchantName} ${existing.titleEn}`), tokens);
      if (sameMerchant && offer.offerPriceSar && existing.offerPriceSar && !samePrice) return false;
      return (sameMerchant && (samePrice || sameDiscount) && sim >= 0.45) || sim >= 0.80;
    });

    if (match) {
      dedupedCount++;
      const existingUrls = new Set(match.sources.map((s) => `${s.platform}:${s.url}`));
      for (const s of offer.sources || []) {
        const key = `${s.platform}:${s.url}`;
        if (!existingUrls.has(key)) {
          match.sources.push(s);
          existingUrls.add(key);
        }
      }
      // Keep higher confidence & richer media
      if (!match.imageUrl && offer.imageUrl) match.imageUrl = offer.imageUrl;
      if ((offer.confidenceScore || 0) > (match.confidenceScore || 0)) {
        match.confidenceScore = offer.confidenceScore;
      }
    } else {
      merged.push({ ...offer, sources: [...(offer.sources || [])] });
    }
  }

  return { offers: merged, dedupedCount };
}
