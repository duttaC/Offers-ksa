// Shared configuration for Jeddah Deals autonomous pipeline
export const CONFIG = {
  city: "Jeddah",
  timezone: "Asia/Riyadh",
  // Strict Jeddah metro bounding box (south, west, north, east)
  bbox: {
    south: 21.34,
    west: 39.06,
    north: 21.82,
    east: 39.31,
  },
  // High-density Jeddah districts for geo-classification & map clustering
  districts: [
    { name: "Obhur North", nameAr: "أبحر الشمالية", lat: 21.745, lng: 39.105 },
    { name: "Obhur South", nameAr: "أبحر الجنوبية", lat: 21.702, lng: 39.108 },
    { name: "Al Shatie (Corniche)", nameAr: "الشاطئ (الكورنيش)", lat: 21.622, lng: 39.110 },
    { name: "Al Muhammadiyyah", nameAr: "المحمدية", lat: 21.648, lng: 39.126 },
    { name: "Al Naeem", nameAr: "النعيم", lat: 21.616, lng: 39.146 },
    { name: "Al Marwah", nameAr: "المروة", lat: 21.608, lng: 39.205 },
    { name: "Al Zahra", nameAr: "الزهراء", lat: 21.592, lng: 39.130 },
    { name: "Al Salamah", nameAr: "السلامة", lat: 21.584, lng: 39.152 },
    { name: "Al Khalidiyah", nameAr: "الخالدية", lat: 21.564, lng: 39.137 },
    { name: "Al Rawdah", nameAr: "الروضة", lat: 21.568, lng: 39.160 },
    { name: "Al Andalus (Tahlia)", nameAr: "الأندلس (التحلية)", lat: 21.547, lng: 39.150 },
    { name: "Al Hamra", nameAr: "الحمراء", lat: 21.519, lng: 39.162 },
    { name: "Al Aziziyah", nameAr: "العزيزية", lat: 21.539, lng: 39.190 },
    { name: "Al Bawadi", nameAr: "البوادي", lat: 21.585, lng: 39.177 },
    { name: "Al Balad", nameAr: "البلد", lat: 21.485, lng: 39.187 },
    { name: "Al Hamdaniyah", nameAr: "الحمدانية", lat: 21.758, lng: 39.196 },
  ],
  // Hashtags & keywords used across Instagram, TikTok, X, Reddit, Google
  searchTerms: {
    hashtags: [
      "عروض_جدة",
      "مطاعم_جدة",
      "خصومات_جدة",
      "كافيهات_جدة",
      "عيادات_جدة",
      "صالونات_جدة",
      "jeddahdeals",
      "jeddahoffers",
      "jeddahfood",
      "jeddahrestaurants",
    ],
    queries: [
      "Jeddah restaurant offer discount",
      "عروض مطاعم جدة خصم",
      "عروض عيادات اسنان تجميل جدة",
      "عروض صالونات سبا جدة",
    ],
  },
  // Nominatim queries to seed Jeddah directory with zero API key
  directoryQueries: [
    { q: "restaurant", vertical: "food", primaryType: "Casual Dining", limit: 25 },
    { q: "cafe", vertical: "food", primaryType: "Specialty Café", limit: 20 },
    { q: "fast food", vertical: "food", primaryType: "Fast Food", limit: 15 },
    { q: "bakery", vertical: "food", primaryType: "Bakery & Desserts", limit: 10 },
    { q: "dental clinic", vertical: "service", primaryType: "Dental Clinic", limit: 15 },
    { q: "beauty salon", vertical: "service", primaryType: "Salon & Spa", limit: 15 },
    { q: "gym fitness", vertical: "service", primaryType: "Gym & Fitness", limit: 15 },
    { q: "car wash", vertical: "service", primaryType: "Car Wash & Detailing", limit: 10 },
  ],
  priceTierMeta: {
    1: { symbol: "$", label: "Budget", labelAr: "اقتصادي", hint: "< 35 SAR" },
    2: { symbol: "$$", label: "Moderate", labelAr: "متوسط", hint: "35–80 SAR" },
    3: { symbol: "$$$", label: "Upscale", labelAr: "راقي", hint: "80–180 SAR" },
    4: { symbol: "$$$$", label: "Luxury", labelAr: "فاخر", hint: "180+ SAR" },
  },
  dailyBudgetUsd: Number(process.env.DAILY_BUDGET_USD || 20),
  confidenceThresholdPublish: 0.72,
  confidenceThresholdQuarantine: 0.50,
};

export function nearestDistrict(lat, lng) {
  if (typeof lat !== "number" || typeof lng !== "number" || Number.isNaN(lat) || Number.isNaN(lng)) {
    return CONFIG.districts[9]; // Al Rawdah default
  }
  let best = CONFIG.districts[0];
  let bestDist = Infinity;
  for (const d of CONFIG.districts) {
    const dy = d.lat - lat;
    const dx = d.lng - lng;
    const dist = dy * dy + dx * dx;
    if (dist < bestDist) {
      bestDist = dist;
      best = d;
    }
  }
  return best;
}

export function slugify(str) {
  return String(str || "item")
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "merchant";
}

export function formatAstTimestamp(date = new Date()) {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: CONFIG.timezone,
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date) + " AST";
  } catch {
    return date.toISOString();
  }
}
