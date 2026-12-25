// Jeddah Deals (عروض جدة) v3 — Clean Marketplace UI, Exact Price Filtering, Taxonomy & Unblocked Map
const I18N = {
  en: {
    brandName: "Jeddah Deals",
    navDiscover: "Discover",
    navMerchants: "Merchants",
    navMap: "Map",
    navSaved: "Saved",
    navSubmit: "+ Submit",
    navAdmin: "Ops",
    searchPh: "Search restaurants, cafés, clinics, salons, or deals...",
    heroTitle: "Verified Live Deals in Jeddah",
    heroDesc: "Filtered, categorized & priced accurately — zero empty restaurants, zero expired junk.",
    all: "All",
    food: "Food & Dining",
    service: "Services",
    filters: "Filters",
    reset: "Clear all",
    priceRange: "Exact Offer Price (SAR)",
    category: "Category",
    district: "Jeddah District",
    source: "Source",
    offersView: "Offers",
    merchantsView: "Merchants",
    sortEnding: "Ending Soon",
    sortDiscount: "Highest Discount",
    sortPrice: "Lowest Price",
    sortNewest: "Newest",
    sar: "SAR",
    ongoing: "Ongoing",
    ends: "Ends",
    starts: "Starts",
    upcoming: "Upcoming",
    active: "Active",
    copyCode: "Copy Code",
    copied: "Copied!",
    openSource: "Open Source",
    reportExpired: "Report Expired",
    reported: "Reported — thank you!",
    savedToast: "Saved!",
    removedToast: "Removed",
    noOffers: "No offers match these exact filters. Try clearing one filter.",
    adminTitle: "Autonomous Pipeline Ops",
    adminSub: "Runs daily at 04:00 & 12:00 AST · Zero personal passwords.",
    runNow: "Run Pipeline Now",
    running: "Running…",
    submitTitle: "Submit a Public Offer Link",
    submitSub: "Bridge for Snapchat Stories or any public IG/TikTok/Web deal.",
    submitBtn: "Analyze & Publish",
    liveOffersLbl: "Live Offers",
    businessesLbl: "Businesses",
    categoriesLbl: "Categories",
    under35: "Under 35 SAR",
    tier2Lbl: "35–100 SAR",
    tier3Lbl: "101–300 SAR",
    tier4Lbl: "300+ SAR",
    pctLbl: "% Off / Perks",
    noFixedPrice: "No fixed price",
    fiftyPlus: "50%+ Off",
    bogoLbl: "1+1 / Free",
    endingSoonLbl: "Ending Soon",
    verticalLbl: "Vertical",
    loadMore: "Load More",
    loadMoreMerchants: "Load More Merchants",
    remaining: "remaining",
    mostOffers: "Most Offers",
    azSort: "A–Z",
    offersFound: "offers found",
    offerWord: "offer",
    offersWord: "offers",
    upTo: "Up to",
    fromLbl: "From",
    codeLbl: "Code",
    foodShort: "Food",
    serviceShort: "Services",
    mapSub: "live offers plotted across Jeddah districts",
    aiVerified: "AI Verified",
  },
  ar: {
    brandName: "عروض جدة",
    navDiscover: "الرئيسية",
    navMerchants: "المتاجر والمطاعم",
    navMap: "الخريطة",
    navSaved: "المحفوظة",
    navSubmit: "+ أضف عرض",
    navAdmin: "الإدارة",
    searchPh: "ابحث عن مطاعم، كافيهات، عيادات، صالونات...",
    heroTitle: "عروض جدة الحية والموثقة",
    heroDesc: "مصنفة ومفلترة بدقة حسب السعر الفعلي — بدون مطاعم بلا عروض.",
    all: "الكل",
    food: "مطاعم وأغذية",
    service: "خدمات",
    filters: "التصفية",
    reset: "مسح الكل",
    priceRange: "السعر الفعلي للعرض (ريال)",
    category: "التصنيف",
    district: "حي جدة",
    source: "المصدر",
    offersView: "العروض",
    merchantsView: "المتاجر",
    sortEnding: "ينتهي قريباً",
    sortDiscount: "أعلى خصم",
    sortPrice: "الأقل سعراً",
    sortNewest: "الأحدث",
    sar: "ر.س",
    ongoing: "مستمر",
    ends: "ينتهي",
    starts: "يبدأ",
    upcoming: "قريباً",
    active: "ساري",
    copyCode: "نسخ الكود",
    copied: "تم النسخ!",
    openSource: "فتح المصدر",
    reportExpired: "إبلاغ منتهي",
    reported: "تم الإبلاغ — شكراً!",
    savedToast: "تم الحفظ!",
    removedToast: "تمت الإزالة",
    noOffers: "لا توجد عروض مطابقة لهذه التصفية الدقيقة.",
    adminTitle: "لوحة تحكم التشغيل التلقائي",
    adminSub: "تشغيل يومي تلقائي 04:00 و 12:00 بتوقيت الرياض.",
    runNow: "تشغيل التحديث الآن",
    running: "جاري التحديث…",
    submitTitle: "أضف رابط عرض عام",
    submitSub: "جسر آمن لقنوات سناب شات وإنستغرام وتيك توك.",
    submitBtn: "تحليل ونشر",
    liveOffersLbl: "عروض حية",
    businessesLbl: "متاجر ومطاعم",
    categoriesLbl: "تصنيفات",
    under35: "أقل من 35 ر.س",
    tier2Lbl: "35–100 ر.س",
    tier3Lbl: "101–300 ر.س",
    tier4Lbl: "300+ ر.س",
    pctLbl: "نسبة خصم / مزايا",
    noFixedPrice: "بدون سعر ثابت",
    fiftyPlus: "خصم 50%+",
    bogoLbl: "1+1 / مجاني",
    endingSoonLbl: "ينتهي قريباً",
    verticalLbl: "القسم",
    loadMore: "عرض المزيد",
    loadMoreMerchants: "عرض المزيد من المتاجر",
    remaining: "متبقي",
    mostOffers: "الأكثر عروضاً",
    azSort: "أ–ي",
    offersFound: "عرض مطابق",
    offerWord: "عرض",
    offersWord: "عروض",
    upTo: "حتى",
    fromLbl: "يبدأ من",
    codeLbl: "الكود",
    foodShort: "مطاعم",
    serviceShort: "خدمات",
    mapSub: "عرض حي موزعة على أحياء جدة",
    aiVerified: "موثّق بالذكاء الاصطناعي",
  },
};

const CAT_ICONS = {
  "Restaurants": "🍽️",
  "Cafés & Coffee": "☕",
  "Food Delivery": "🛵",
  "Groceries & Snacks": "🛒",
  "Bakery & Desserts": "🥐",
  "Dental Clinics": "🦷",
  "Laser & Skin": "✨",
  "Salons & Spa": "💆",
  "Clinics & Pharmacies": "🏥",
  "Gyms & Fitness": "🏋️",
  "Automotive": "🚗",
  "Travel & Hotels": "✈️",
  "Fashion & Perfumes": "👗",
  "Electronics & Home": "📱",
  "Banking & Cards": "💳",
  "Events, Kids & Education": "🎟️",
  "Home & Lifestyle": "🏡",
};

const SOURCE_META = {
  oroodmix: { short: "OM", name: "OroodMix" },
  goldendiscount: { short: "GD", name: "GoldenDiscount" },
  jcci: { short: "JC", name: "Jeddah Chamber" },
  tiktok: { short: "TT", name: "TikTok" },
  snapchat: { short: "SC", name: "Snapchat" },
  instagram: { short: "IG", name: "Instagram" },
  x: { short: "X", name: "X" },
  facebook: { short: "FB", name: "Facebook" },
  reddit: { short: "RD", name: "Reddit" },
  web: { short: "W", name: "Web / Clinic" },
};

const state = {
  lang: localStorage.getItem("jd_lang") || "en",
  theme: localStorage.getItem("jd_theme") || "light",
  tab: (location.hash || "#discover").slice(1) || "discover",
  savedIds: new Set(JSON.parse(localStorage.getItem("jd_saved") || "[]")),
  offerLimit: 48,
  merchantLimit: 40,
  merchantSort: "offers",
  filters: {
    vertical: "all",
    priceTier: "all",
    category: "all",
    district: "all",
    source: "all",
    discountMin: 0,
    offerType: "all",
    endingSoon: false,
    q: "",
    sort: "ending_soon",
  },
  overview: null,
  offers: [],
  merchants: [],
  admin: null,
  leafletMap: null,
};

const t = (k) => I18N[state.lang][k] || k;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function applyLocaleAndTheme() {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
  document.documentElement.setAttribute("data-theme", state.theme);
  document.getElementById("langToggle").textContent = state.lang === "en" ? "عربي" : "EN";
  document.getElementById("globalSearch").placeholder = t("searchPh");
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (I18N[state.lang][key]) el.textContent = t(key);
  });
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2400);
}

function isLogoUrl(url = "") {
  return /oroodmix\.com\/media\/logos/i.test(url || "");
}

function heroValueText(o) {
  if (o.discountPercent) return `${o.discountPercent}% OFF`;
  if (o.offerType === "bogo" || o.offerType === "free_item") return "1+1 / FREE";
  if (o.offerType === "cashback") return "CASHBACK";
  if (o.offerPriceSar) return `${o.offerPriceSar} SAR`;
  if (o.offerType === "fee_waiver") return "0 FEES";
  if (o.offerType === "points") return "POINTS";
  return "DEAL";
}

function expiryLabel(o) {
  if (o.status === "upcoming" && o.startAt) return `${t("starts")} ${o.startAt}`;
  if (!o.endAt) return t("ongoing");
  const d = Math.ceil((new Date(o.endAt + "T23:59:59+03:00") - new Date()) / 86400000);
  if (d <= 0) return state.lang === "ar" ? "ينتهي اليوم" : "Ends today";
  if (d <= 7) return state.lang === "ar" ? `${d} أيام متبقية` : `${d}d left`;
  return o.endAt;
}

function renderMedia(o, title) {
  const badge = o.discountPercent
    ? `<span class="pill pill-urgent">${o.discountPercent}% OFF</span>`
    : o.offerType === "bogo" || o.offerType === "free_item"
    ? `<span class="pill pill-urgent">1+1 / FREE</span>`
    : o.offerType === "cashback"
    ? `<span class="pill pill-brand">Cashback</span>`
    : o.status === "upcoming"
    ? `<span class="pill pill-brand">${t("upcoming")}</span>`
    : `<span class="pill pill-new">DEAL</span>`;
  const saved = state.savedIds.has(o.id);
  const topHtml = `
    <div class="media-top">
      ${badge}
      <button class="save-fab ${saved ? "saved" : ""}" data-save-id="${esc(o.id)}" aria-label="Save">${saved ? "♥" : "♡"}</button>
    </div>`;

  if (o.imageUrl && isLogoUrl(o.imageUrl)) {
    return `
      <div class="offer-media mode-logo">
        ${topHtml}
        <img src="${esc(o.imageUrl)}" alt="${esc(o.merchantName)}" loading="lazy" onerror="this.style.display='none'" />
      </div>`;
  }
  if (o.imageUrl) {
    return `
      <div class="offer-media mode-photo" style="background:linear-gradient(135deg,${o.accentA || "#0E7C7B"},${o.accentB || "#084D4C"});">
        <img src="${esc(o.imageUrl)}" alt="${esc(title)}" loading="lazy" onerror="this.style.display='none'" />
        <span class="scrim"></span>
        ${topHtml}
        <div class="media-bottom"><span class="pill pill-light">${CAT_ICONS[o.categoryTag] || "🏷️"} ${esc(o.categoryTag)}</span></div>
      </div>`;
  }
  return `
    <div class="offer-media mode-poster" style="background:linear-gradient(135deg,${o.accentA || "#0E7C7B"},${o.accentB || "#094348"});">
      ${topHtml}
      <span class="poster-big">${esc(heroValueText(o))}</span>
      <span class="poster-sub">${CAT_ICONS[o.categoryTag] || "🏷️"} ${esc(o.categoryTag)}</span>
    </div>`;
}

function renderOfferCard(o) {
  const title = state.lang === "ar" ? o.titleAr || o.titleEn : o.titleEn;
  const merch = state.lang === "ar" ? o.merchantNameAr || o.merchantName : o.merchantName;
  const dist = state.lang === "ar" ? o.districtAr || o.district : o.district;
  const src = o.sources?.[0] || { platform: "web" };
  const sm = SOURCE_META[src.platform] || { short: "W", name: src.platform };

  return `
    <article class="offer-card" data-offer-id="${esc(o.id)}">
      ${renderMedia(o, title)}
      <div class="offer-body">
        <div class="card-eyebrow">
          <span>${esc(o.categoryTag)}</span>
          <span style="color:var(--text-muted);font-weight:600;">${esc(dist)}</span>
        </div>
        <div class="card-merchant"><span>${esc(merch)}</span></div>
        <h3 class="offer-title">${esc(title)}</h3>
        ${o.paymentPartner ? `<span class="partner-note">💳 ${esc(o.paymentPartner)}</span>` : ""}
        <div class="price-row">
          ${o.offerPriceSar
            ? `<span class="price-now accent">${o.offerPriceSar} ${t("sar")}</span>${o.originalPriceSar ? `<span class="price-old">${o.originalPriceSar} ${t("sar")}</span>` : ""}`
            : `<span class="price-now">${o.discountPercent ? `${o.discountPercent}% OFF` : esc(heroValueText(o))}</span>`}
          ${o.discountPercent && o.offerPriceSar ? `<span class="save-tag">Save ${o.discountPercent}%</span>` : ""}
        </div>
        <div class="card-foot">
          <span class="src-badge">
            <span class="src-dot src-${esc(src.platform)}">${sm.short}</span>
            ${esc(sm.name)}
          </span>
          <span class="foot-exp">${esc(expiryLabel(o))}</span>
        </div>
      </div>
    </article>`;
}

function renderCategoryRail() {
  const ov = state.overview || { categoryCounts: [], stats: {} };
  const total = (ov.stats?.activeOffers || 0) + (ov.stats?.upcomingOffers || 0);
  const f = state.filters;
  return `
    <div class="cat-rail" aria-label="Categories">
      <button class="cat-tile ${f.category === "all" && f.vertical === "all" ? "active" : ""}" data-cat="all">
        <span class="ct-ico">🔥</span>
        <span class="ct-name">${t("all")}</span>
        <span class="ct-count">${total}</span>
      </button>
      ${(ov.categoryCounts || [])
        .map(
          (c) => `
        <button class="cat-tile ${f.category === c.name ? "active" : ""}" data-cat="${esc(c.name)}">
          <span class="ct-ico">${CAT_ICONS[c.name] || "🏷️"}</span>
          <span class="ct-name">${esc(c.name)}</span>
          <span class="ct-count">${c.count}</span>
        </button>`
        )
        .join("")}
    </div>`;
}

function renderFiltersMarkup(inDrawer = false) {
  const f = state.filters;
  const ov = state.overview || { categoryCounts: [], priceCounts: {}, sourceCounts: {}, districts: [] };
  const priceLabels = [
    ["1", state.lang === "ar" ? "< 35 ر.س" : "< 35 SAR", t("under35")],
    ["2", state.lang === "ar" ? "35–100 ر.س" : "35–100 SAR", t("tier2Lbl")],
    ["3", state.lang === "ar" ? "101–300 ر.س" : "101–300 SAR", t("tier3Lbl")],
    ["4", state.lang === "ar" ? "300+ ر.س" : "300+ SAR", t("tier4Lbl")],
    ["pct", t("pctLbl"), t("noFixedPrice")],
  ];

  return `
    <div class="sidebar-head">
      <h3>${t("filters")}</h3>
      <div style="display:flex;gap:10px;align-items:center;">
        <button class="text-link" id="${inDrawer ? "resetDrawerBtn" : "resetFiltersBtn"}">${t("reset")}</button>
        ${inDrawer ? `<button class="icon-btn" id="closeDrawerBtn">×</button>` : ""}
      </div>
    </div>
    <div class="filter-group">
      <h4>${t("priceRange")}</h4>
      <div class="price-list">
        ${priceLabels
          .map(
            ([val, shortLb]) => `
          <button class="price-opt ${String(f.priceTier) === val ? "active" : ""}" data-filter="priceTier" data-val="${val}">
            <span>${shortLb}</span>
            <span class="cnt">${ov.priceCounts?.[val] ?? 0}</span>
          </button>`
          )
          .join("")}
      </div>
    </div>
    <div class="filter-group">
      <h4>${t("verticalLbl")}</h4>
      <div class="chip-wrap">
        <button class="chip ${f.vertical === "all" ? "active" : ""}" data-filter="vertical" data-val="all">${t("all")}</button>
        <button class="chip ${f.vertical === "food" ? "active" : ""}" data-filter="vertical" data-val="food">🍽️ ${t("food")} <small>${ov.stats?.foodOffers ?? 0}</small></button>
        <button class="chip ${f.vertical === "service" ? "active" : ""}" data-filter="vertical" data-val="service">🧰 ${t("service")} <small>${ov.stats?.serviceOffers ?? 0}</small></button>
      </div>
    </div>
    <div class="filter-group">
      <h4>${t("source")}</h4>
      <div class="chip-wrap">
        ${Object.entries(SOURCE_META)
          .filter(([k]) => (ov.sourceCounts?.[k] || 0) > 0)
          .map(
            ([k, m]) =>
              `<button class="chip ${f.source === k ? "active" : ""}" data-filter="source" data-val="${k}">${m.name} <small>${ov.sourceCounts[k]}</small></button>`
          )
          .join("")}
      </div>
    </div>
    <div class="filter-group">
      <h4>${t("district")}</h4>
      <div class="chip-wrap">
        ${(ov.districts || [])
          .slice(0, 12)
          .map(
            (d) =>
              `<button class="chip ${f.district === d.name ? "active" : ""}" data-filter="district" data-val="${esc(d.name)}">${esc(state.lang === "ar" ? d.nameAr : d.name)}</button>`
          )
          .join("")}
      </div>
    </div>
    ${inDrawer ? `<button class="btn btn-primary" id="applyDrawerBtn" style="margin-top:auto;">Show ${state.offers.length} Offers</button>` : ""}`;
}

function renderActiveChips() {
  const f = state.filters;
  const pills = [];
  if (f.vertical !== "all") pills.push([t(f.vertical), "vertical", "all"]);
  if (f.category !== "all") pills.push([f.category, "category", "all"]);
  if (f.priceTier !== "all") {
    const names = { 1: t("under35"), 2: t("tier2Lbl"), 3: t("tier3Lbl"), 4: t("tier4Lbl"), pct: t("pctLbl") };
    pills.push([names[f.priceTier] || f.priceTier, "priceTier", "all"]);
  }
  if (f.district !== "all") pills.push([f.district, "district", "all"]);
  if (f.source !== "all") pills.push([SOURCE_META[f.source]?.name || f.source, "source", "all"]);
  if (f.discountMin > 0) pills.push([`${f.discountMin}%+`, "discountMin", 0]);
  if (f.offerType !== "all") pills.push([t("bogoLbl"), "offerType", "all"]);
  if (f.endingSoon) pills.push([t("endingSoonLbl"), "endingSoon", false]);
  if (!pills.length) return "";
  return `<div class="active-chips">${pills.map(([lb, k, resetVal]) => `<button class="active-chip" data-clear-key="${k}" data-clear-val="${resetVal}">${esc(lb)} ×</button>`).join("")}</div>`;
}

function renderDiscover() {
  const s = state.overview?.stats || {};
  const pc = state.overview?.priceCounts || {};
  const f = state.filters;

  return `
    ${renderCategoryRail()}
    <div class="hero-bar">
      <div>
        <h1>${t("heroTitle")}</h1>
        <p>${t("heroDesc")}</p>
      </div>
      <div class="hero-stats">
        <div class="hstat"><strong>${(s.activeOffers || 0) + (s.upcomingOffers || 0)}</strong><small>${t("liveOffersLbl")}</small></div>
        <div class="hstat"><strong>${s.merchantsWithOffers || 0}</strong><small>${t("businessesLbl")}</small></div>
        <div class="hstat"><strong>${(state.overview?.categoryCounts || []).length}</strong><small>${t("categoriesLbl")}</small></div>
      </div>
    </div>

    <div class="quick-bar">
      <button class="qpill ${String(f.priceTier) === "1" ? "active" : ""}" data-filter="priceTier" data-val="1">${t("under35")} <small>${pc["1"] ?? 0}</small></button>
      <button class="qpill ${String(f.priceTier) === "2" ? "active" : ""}" data-filter="priceTier" data-val="2">${t("tier2Lbl")} <small>${pc["2"] ?? 0}</small></button>
      <button class="qpill ${String(f.priceTier) === "3" ? "active" : ""}" data-filter="priceTier" data-val="3">${t("tier3Lbl")} <small>${pc["3"] ?? 0}</small></button>
      <button class="qpill ${String(f.priceTier) === "4" ? "active" : ""}" data-filter="priceTier" data-val="4">${t("tier4Lbl")} <small>${pc["4"] ?? 0}</small></button>
      <button class="qpill urgent ${f.discountMin === 50 ? "active" : ""}" data-toggle="fiftyPlus">${t("fiftyPlus")} <small>${s.fiftyPlus ?? 0}</small></button>
      <button class="qpill ${f.offerType === "bogo" ? "active" : ""}" data-toggle="bogo">${t("bogoLbl")} <small>${s.bogoCount ?? 0}</small></button>
      <button class="qpill urgent ${f.endingSoon ? "active" : ""}" data-toggle="endingSoon">⏰ ${t("endingSoonLbl")}</button>
    </div>

    <div class="discover-grid">
      <aside class="sidebar-card">${renderFiltersMarkup(false)}</aside>
      <section>
        <div class="toolbar">
          <div class="toolbar-left">
            <button class="mobile-filter-btn" id="openDrawerBtn">⚙ ${t("filters")}</button>
            <h2>${state.offers.length} ${t("offersFound")}</h2>
          </div>
          <div class="toolbar-controls">
            <div class="segmented">
              <button class="active" data-nav="discover">${t("offersView")}</button>
              <button data-nav="merchants">${t("merchantsView")} (${s.merchantsWithOffers || 0})</button>
            </div>
            <select id="sortSelect" class="select-clean">
              <option value="ending_soon" ${f.sort === "ending_soon" ? "selected" : ""}>${t("sortEnding")}</option>
              <option value="discount" ${f.sort === "discount" ? "selected" : ""}>${t("sortDiscount")}</option>
              <option value="price_low" ${f.sort === "price_low" ? "selected" : ""}>${t("sortPrice")}</option>
              <option value="newest" ${f.sort === "newest" ? "selected" : ""}>${t("sortNewest")}</option>
            </select>
          </div>
        </div>
        ${renderActiveChips()}
        ${
          state.offers.length
            ? `<div class="offers-grid">${state.offers.slice(0, state.offerLimit).map(renderOfferCard).join("")}</div>
               ${state.offers.length > state.offerLimit
                 ? `<div style="text-align:center;margin-top:24px;"><button class="btn btn-primary" id="loadMoreOffersBtn">${t("loadMore")} (${state.offers.length - state.offerLimit} ${t("remaining")})</button></div>`
                 : ""}`
            : `<div class="empty-state">${t("noOffers")}</div>`
        }
      </section>
    </div>`;
}

function renderMerchants() {
  const f = state.filters;
  return `
    ${renderCategoryRail()}
    <div class="toolbar">
      <h2>${state.merchants.length} ${state.lang === "ar" ? "متجر ومطعم بعروض حالية" : "Businesses with Active Offers"}</h2>
      <div class="toolbar-controls">
        <div class="segmented">
          <button class="${f.vertical === "all" ? "active" : ""}" data-mvert="all">${t("all")}</button>
          <button class="${f.vertical === "food" ? "active" : ""}" data-mvert="food">🍽️ ${t("food")}</button>
          <button class="${f.vertical === "service" ? "active" : ""}" data-mvert="service">🧰 ${t("service")}</button>
        </div>
        <select id="merchantSortSelect" class="select-clean">
          <option value="offers" ${state.merchantSort === "offers" ? "selected" : ""}>${t("mostOffers")}</option>
          <option value="name" ${state.merchantSort === "name" ? "selected" : ""}>${t("azSort")}</option>
        </select>
      </div>
    </div>
    <div class="merchants-grid">
      ${state.merchants
        .slice(0, state.merchantLimit)
        .map((m) => {
          const name = state.lang === "ar" ? m.nameAr || m.nameEn : m.nameEn;
          const dist = state.lang === "ar" ? m.districtAr || m.district : m.district;
          const initials = (m.nameEn || "JD").split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
          return `
            <div class="merchant-card">
              <div class="mc-head">
                <div class="mc-logo">${m.logoUrl ? `<img src="${esc(m.logoUrl)}" alt="${esc(name)}" loading="lazy" onerror="this.parentElement.textContent='${esc(initials)}'" />` : esc(initials)}</div>
                <div class="mc-info">
                  <h3>${esc(name)}</h3>
                  <div class="mc-meta">
                    <span class="pill pill-soft-brand">${CAT_ICONS[m.primaryType] || "🏷️"} ${esc(m.primaryType)}</span>
                    <span>${esc(dist)}</span>
                  </div>
                </div>
                <div class="mc-count">${m.activeOfferCount}<small>${m.activeOfferCount === 1 ? t("offerWord") : t("offersWord")}</small></div>
              </div>
              <div class="mc-summary">
                ${m.maxDiscount > 0 ? `<span class="pill pill-soft-urgent">${t("upTo")} ${m.maxDiscount}% OFF</span>` : ""}
                ${m.minPrice ? `<span class="pill pill-soft-success">${t("fromLbl")} ${m.minPrice} ${t("sar")}</span>` : ""}
                ${Object.entries(m.socials || {}).slice(0, 2).map(([pl, h]) => `<span class="pill pill-soft-muted">@${esc(String(h).replace(/^@/, "").slice(0, 18))}</span>`).join("")}
              </div>
              <div class="mc-offers">
                ${(m.offers || [])
                  .slice(0, 3)
                  .map(
                    (o) => `
                  <div class="mc-deal" data-offer-id="${esc(o.id)}">
                    <span class="mc-deal-title">${esc(state.lang === "ar" ? o.titleAr || o.titleEn : o.titleEn)}</span>
                    <span class="mc-deal-val">${o.offerPriceSar ? `${o.offerPriceSar} ${t("sar")}` : o.discountPercent ? `${o.discountPercent}% OFF` : heroValueText(o)}</span>
                  </div>`
                  )
                  .join("")}
              </div>
            </div>`;
        })
        .join("")}
    </div>
    ${state.merchants.length > state.merchantLimit
      ? `<div style="text-align:center;margin-top:22px;"><button class="btn btn-primary" id="loadMoreMerchantsBtn">${t("loadMoreMerchants")} (${state.merchants.length - state.merchantLimit} ${t("remaining")})</button></div>`
      : ""}`;
}

function renderMap() {
  const f = state.filters;
  return `
    <div class="toolbar">
      <div>
        <h2>${state.lang === "ar" ? "خريطة عروض جدة التفاعلية" : "Interactive Jeddah Deals Map"}</h2>
        <small style="color:var(--text-muted);">${state.offers.length} ${t("mapSub")}</small>
      </div>
      <div class="toolbar-controls">
        <button class="qpill ${f.vertical === "all" ? "active" : ""}" data-filter="vertical" data-val="all">${t("all")}</button>
        <button class="qpill ${f.vertical === "food" ? "active" : ""}" data-filter="vertical" data-val="food">🍽️ ${t("foodShort")}</button>
        <button class="qpill ${f.vertical === "service" ? "active" : ""}" data-filter="vertical" data-val="service">🧰 ${t("serviceShort")}</button>
        <button class="qpill ${String(f.priceTier) === "1" ? "active" : ""}" data-filter="priceTier" data-val="1">${t("under35")}</button>
        <button class="qpill urgent ${f.discountMin === 50 ? "active" : ""}" data-toggle="fiftyPlus">${t("fiftyPlus")}</button>
      </div>
    </div>
    <div class="map-layout">
      <div id="jeddahMap"></div>
      <div class="map-side">
        ${state.offers
          .slice(0, 30)
          .map(
            (o) => `
          <div class="map-card" data-offer-id="${esc(o.id)}">
            <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text-brand);font-weight:700;margin-bottom:3px;">
              <span>${CAT_ICONS[o.categoryTag] || "🏷️"} ${esc(o.categoryTag)}</span>
              <span>${esc(o.district)}</span>
            </div>
            <div style="font-weight:700;font-size:13px;margin-bottom:3px;">${esc(o.merchantName)}</div>
            <div style="font-size:12px;color:var(--text-secondary);">${esc(state.lang === "ar" ? o.titleAr || o.titleEn : o.titleEn)}</div>
            <div style="font-size:12px;font-weight:800;color:var(--text-urgent);margin-top:4px;">${o.offerPriceSar ? `${o.offerPriceSar} SAR` : o.discountPercent ? `${o.discountPercent}% OFF` : heroValueText(o)}</div>
          </div>`
          )
          .join("")}
      </div>
    </div>`;
}

function initLeafletMap() {
  const el = document.getElementById("jeddahMap");
  if (!el || typeof L === "undefined") return;
  if (state.leafletMap) {
    state.leafletMap.remove();
    state.leafletMap = null;
  }
  const map = L.map("jeddahMap").setView([21.568, 39.155], 12);

  // Esri World Street Map: bilingual AR+EN Jeddah map, zero API key required, works under Referrer-Policy: no-referrer!
  // (CartoDB now serves a 2049-byte "API KEY REQUIRED" watermark PNG!)
  const primaryTiles = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
    attribution: "Tiles &copy; Esri &mdash; Source: Esri, HERE, Garmin, OpenStreetMap contributors",
    maxZoom: 18,
  }).addTo(map);

  // Automatic fallback to OpenStreetMap DE (distinct host, zero API key required)
  let fallbackAdded = false;
  primaryTiles.on("tileerror", () => {
    if (fallbackAdded) return;
    fallbackAdded = true;
    L.tileLayer("https://tile.openstreetmap.de/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);
  });

  state.offers.slice(0, 120).forEach((o, i) => {
    if (typeof o.lat !== "number" || typeof o.lng !== "number") return;
    // Slight deterministic jitter so citywide offers spread visually instead of stacking on 1 pixel
    const jitterLat = o.lat + (((i * 37) % 11) - 5) * 0.0022;
    const jitterLng = o.lng + (((i * 53) % 11) - 5) * 0.0022;
    const label = o.offerPriceSar ? `${o.offerPriceSar} SAR` : o.discountPercent ? `${o.discountPercent}%` : "DEAL";
    const icon = L.divIcon({
      className: "",
      html: `<span class="map-pin ${o.vertical === "food" ? "food" : ""}">${esc(label)}</span>`,
      iconSize: [0, 0],
    });
    const m = L.marker([jitterLat, jitterLng], { icon }).addTo(map);
    m.bindPopup(
      `<div style="font-family:inherit;min-width:180px;"><strong>${esc(o.merchantName)}</strong><div style="font-size:12px;margin:4px 0;">${esc(o.titleEn)}</div><strong style="color:#0E7C7B;">${esc(o.offerPriceSar ? o.offerPriceSar + " SAR" : o.discountPercent ? o.discountPercent + "% OFF" : heroValueText(o))}</strong> · <small>${esc(o.district)}</small></div>`
    );
  });
  state.leafletMap = map;
}

function renderSaved() {
  const saved = state.offers.filter((o) => state.savedIds.has(o.id));
  return `
    <div class="toolbar"><h2>${t("navSaved")} (${saved.length})</h2></div>
    ${saved.length ? `<div class="offers-grid">${saved.map(renderOfferCard).join("")}</div>` : `<div class="empty-state">Tap ♡ on any offer card to bookmark it.</div>`}`;
}

function renderSubmit() {
  return `
    <form class="form-card" id="submitForm">
      <h2>${t("submitTitle")}</h2>
      <p style="font-size:13.5px;color:var(--text-secondary);">${t("submitSub")}</p>
      <div class="field"><label>Platform</label><select name="platform"><option value="snapchat">Snapchat</option><option value="instagram">Instagram</option><option value="tiktok">TikTok</option><option value="x">X / Twitter</option><option value="web">Website</option></select></div>
      <div class="field"><label>Business Name</label><input name="merchantName" required placeholder="e.g. Section-B Al Rawdah" /></div>
      <div class="field"><label>Public Offer Link</label><input name="postUrl" placeholder="https://..." /></div>
      <div class="field"><label>Flyer Image URL (optional)</label><input name="imageUrl" placeholder="https://.../flyer.jpg" /></div>
      <div class="field"><label>Offer Details</label><textarea name="caption" required placeholder="e.g. 50% off burger combo 29 SAR valid Dec 25-28"></textarea></div>
      <button type="submit" class="btn btn-primary">${t("submitBtn")}</button>
    </form>`;
}

function renderAdmin() {
  const adm = state.admin;
  if (!adm) return `<div class="empty-state">Loading pipeline ops…</div>`;
  const lastRun = adm.ingestionRuns?.[0] || {};
  const badge = (st) =>
    st === "healthy" ? `<span class="pill pill-soft-success">Healthy</span>`
    : st === "bridge_active" ? `<span class="pill pill-soft-info">Bridge Active</span>`
    : st === "needs_key" ? `<span class="pill pill-soft-warning">API Key Needed</span>`
    : `<span class="pill pill-soft-urgent">${esc(st)}</span>`;

  return `
    <div class="toolbar">
      <div><h2 style="font-size:22px;">${t("adminTitle")}</h2><small style="color:var(--text-secondary);">${t("adminSub")}</small></div>
      <button id="runPipelineBtn" class="btn btn-primary" ${adm.pipelineRunning ? "disabled" : ""}>${adm.pipelineRunning ? t("running") : `↻ ${t("runNow")}`}</button>
    </div>
    <div class="kpi-grid">
      <div class="kpi-card"><label>Last Auto Run</label><div class="kpi-val" style="font-size:17px;margin:10px 0;">${esc(adm.meta?.lastRunLabel || "—")}</div><div class="kpi-sub">${esc(adm.meta?.visionMode || "")}</div></div>
      <div class="kpi-card"><label>Businesses w/ Offers</label><div class="kpi-val">${state.overview?.stats?.merchantsWithOffers ?? 0}</div><div class="kpi-sub">${lastRun.merchantsTotal ?? 0} total directory (${(lastRun.merchantsTotal ?? 0) - (state.overview?.stats?.merchantsWithOffers ?? 0)} hidden empty)</div></div>
      <div class="kpi-card"><label>Live Offers</label><div class="kpi-val">${(state.overview?.stats?.activeOffers || 0) + (state.overview?.stats?.upcomingOffers || 0)}</div><div class="kpi-sub">${lastRun.dedupedCount || 0} cross-source deduped</div></div>
      <div class="kpi-card"><label>Daily Cost / Cap</label><div class="kpi-val">$${Number(lastRun.estimatedCostUsd || 0).toFixed(2)}</div><div class="kpi-sub">of $${adm.dailyBudgetUsd || 20}.00 cap</div></div>
    </div>
    <div class="adapters-grid">
      ${(adm.adapterStatuses || []).map((a) => `
        <div class="adapter-card">
          <div class="adapter-head"><span class="src-dot src-${esc(a.platform)}">${SOURCE_META[a.platform]?.short || "W"}</span><strong>${esc(a.label)}</strong>${badge(a.status)}</div>
          <div class="adapter-note">${esc(a.note)}</div>
          <div style="font-size:12px;color:var(--text-muted);display:flex;justify-content:space-between;"><span>Items: <strong>${a.itemsFetched}</strong></span><span>$${Number(a.estimatedCostUsd || 0).toFixed(2)}</span></div>
          ${a.requiredEnv?.length ? `<div>${a.requiredEnv.map((k) => `<span class="adapter-env">.env → ${esc(k)}</span>`).join(" ")}</div>` : ""}
        </div>`).join("")}
    </div>`;
}

function openOfferModal(id) {
  const o = state.offers.find((x) => x.id === id) || state.merchants.flatMap((m) => m.offers || []).find((x) => x.id === id);
  if (!o) return;
  const title = state.lang === "ar" ? o.titleAr || o.titleEn : o.titleEn;
  const merch = state.lang === "ar" ? o.merchantNameAr || o.merchantName : o.merchantName;
  const dist = state.lang === "ar" ? o.districtAr || o.district : o.district;
  const isLogo = isLogoUrl(o.imageUrl);

  document.getElementById("offerModalContent").innerHTML = `
    <div class="modal-hero ${isLogo ? "mode-logo" : o.imageUrl ? "mode-photo" : ""}" style="${!isLogo ? `background:linear-gradient(135deg,${o.accentA || "#0E7C7B"},${o.accentB || "#084D4C"});` : ""}">
      ${o.imageUrl ? `<img src="${esc(o.imageUrl)}" alt="${esc(title)}" />` : `<span class="poster-big" style="color:#fff;">${esc(heroValueText(o))}</span>`}
      <button class="modal-close" id="closeModalBtn">×</button>
    </div>
    <div class="modal-body">
      <div style="color:var(--text-brand);font-size:12.5px;font-weight:700;">${CAT_ICONS[o.categoryTag] || "🏷️"} ${esc(o.categoryTag)} · ${esc(dist)}${o.aiVerified ? ` · <span class="pill pill-soft-success" style="font-size:10px;padding:2px 6px;">✓ ${t("aiVerified")}</span>` : ""}</div>
      <div style="font-size:13.5px;font-weight:700;color:var(--text-secondary);">${esc(merch)}</div>
      <h2 style="font-size:20px;line-height:1.3;">${esc(title)}</h2>
      <div style="display:flex;align-items:baseline;gap:10px;">
        ${o.offerPriceSar ? `<span style="font-size:24px;font-weight:800;color:var(--text-brand);">${o.offerPriceSar} ${t("sar")}</span>` : ""}
        ${o.originalPriceSar ? `<span style="font-size:15px;color:var(--text-muted);text-decoration:line-through;">${o.originalPriceSar} ${t("sar")}</span>` : ""}
        ${o.discountPercent ? `<span class="pill pill-urgent">${o.discountPercent}% OFF</span>` : ""}
      </div>
      ${o.paymentPartner ? `<span class="partner-note">💳 ${esc(o.paymentPartner)}</span>` : ""}
      <div class="validity-box">
        <div><small style="color:var(--text-muted);display:block;">${t("starts")}</small><strong>${esc(o.startAt || "—")}</strong></div>
        <div><small style="color:var(--text-muted);display:block;">${t("ends")}</small><strong>${esc(o.endAt || t("ongoing"))}</strong></div>
      </div>
      <p style="font-size:13px;color:var(--text-secondary);line-height:1.5;">${esc(o.validityNotes || "")}</p>
      ${o.couponCode ? `<div class="coupon-box"><div><small>${t("codeLbl")}</small><div style="font-size:18px;font-weight:800;">${esc(o.couponCode)}</div></div><button class="btn btn-primary" data-copy="${esc(o.couponCode)}">${t("copyCode")}</button></div>` : ""}
      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        ${(o.sources || []).map((s) => `<a class="pill pill-soft-brand" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label || s.platform)} ↗</a>`).join("")}
      </div>
      <div style="display:flex;gap:10px;">
        <button class="btn btn-soft" data-report="${esc(o.id)}">${t("reportExpired")}</button>
        ${o.sources?.[0]?.url && o.sources[0].url !== "#" ? `<a class="btn btn-primary" style="flex:1;" href="${esc(o.sources[0].url)}" target="_blank" rel="noopener">${t("openSource")} ↗</a>` : ""}
      </div>
    </div>`;
  document.getElementById("offerModal").classList.remove("hidden");
}

function render() {
  applyLocaleAndTheme();
  document.querySelectorAll("[data-tab]").forEach((el) => el.classList.toggle("active", el.getAttribute("data-tab") === state.tab));
  const ft = document.getElementById("freshnessText");
  if (ft && state.overview?.meta?.lastRunLabel) ft.textContent = `Jeddah · ${state.overview.stats.activeOffers} live`;

  const main = document.getElementById("appMain");
  if (state.tab === "discover") main.innerHTML = renderDiscover();
  else if (state.tab === "merchants") main.innerHTML = renderMerchants();
  else if (state.tab === "map") {
    main.innerHTML = renderMap();
    setTimeout(initLeafletMap, 30);
  } else if (state.tab === "saved") main.innerHTML = renderSaved();
  else if (state.tab === "submit") main.innerHTML = renderSubmit();
  else if (state.tab === "admin") main.innerHTML = renderAdmin();
}

async function fetchData() {
  const qs = new URLSearchParams();
  const f = state.filters;
  if (f.vertical !== "all") qs.set("vertical", f.vertical);
  if (f.priceTier !== "all") qs.set("priceTier", f.priceTier);
  if (f.category !== "all") qs.set("category", f.category);
  if (f.district !== "all") qs.set("district", f.district);
  if (f.source !== "all") qs.set("source", f.source);
  if (f.discountMin > 0) qs.set("discountMin", String(f.discountMin));
  if (f.offerType !== "all") qs.set("offerType", f.offerType);
  if (f.endingSoon) qs.set("endingSoon", "true");
  if (f.q) qs.set("q", f.q);
  qs.set("sort", f.sort);

  const mqs = new URLSearchParams();
  if (f.vertical !== "all") mqs.set("vertical", f.vertical);
  if (f.category !== "all") mqs.set("category", f.category);
  if (f.q) mqs.set("q", f.q);
  mqs.set("sort", state.merchantSort);

  const [ov, ofr, mr, adm] = await Promise.all([
    fetch("./api/overview").then((r) => r.json()),
    fetch(`./api/offers?${qs.toString()}`).then((r) => r.json()),
    fetch(`./api/merchants?${mqs.toString()}`).then((r) => r.json()),
    fetch("./api/admin/health").then((r) => r.json()),
  ]);
  state.overview = ov;
  state.offers = ofr.offers || [];
  state.merchants = mr.merchants || [];
  state.admin = adm;
  render();
}

function resetAllFilters() {
  state.filters = { vertical: "all", priceTier: "all", category: "all", district: "all", source: "all", discountMin: 0, offerType: "all", endingSoon: false, q: "", sort: "ending_soon" };
  state.offerLimit = 48;
  document.getElementById("globalSearch").value = "";
}

document.addEventListener("click", async (e) => {
  const saveBtn = e.target.closest("[data-save-id]");
  if (saveBtn) {
    e.stopPropagation();
    const id = saveBtn.getAttribute("data-save-id");
    if (state.savedIds.has(id)) { state.savedIds.delete(id); showToast(t("removedToast")); }
    else { state.savedIds.add(id); showToast(t("savedToast")); }
    localStorage.setItem("jd_saved", JSON.stringify([...state.savedIds]));
    return render();
  }
  const catBtn = e.target.closest("[data-cat]");
  if (catBtn) {
    const c = catBtn.getAttribute("data-cat");
    state.filters.category = c === "all" ? "all" : state.filters.category === c ? "all" : c;
    if (c === "all") state.filters.vertical = "all";
    state.offerLimit = 48;
    return fetchData();
  }
  const fBtn = e.target.closest("[data-filter]");
  if (fBtn) {
    const k = fBtn.getAttribute("data-filter");
    const v = fBtn.getAttribute("data-val");
    state.filters[k] = state.filters[k] === v && v !== "all" ? "all" : v;
    state.offerLimit = 48;
    return fetchData();
  }
  const tog = e.target.closest("[data-toggle]");
  if (tog) {
    const key = tog.getAttribute("data-toggle");
    if (key === "fiftyPlus") state.filters.discountMin = state.filters.discountMin === 50 ? 0 : 50;
    else if (key === "bogo") state.filters.offerType = state.filters.offerType === "bogo" ? "all" : "bogo";
    else if (key === "endingSoon") state.filters.endingSoon = !state.filters.endingSoon;
    state.offerLimit = 48;
    return fetchData();
  }
  const clr = e.target.closest("[data-clear-key]");
  if (clr) {
    const k = clr.getAttribute("data-clear-key");
    const v = clr.getAttribute("data-clear-val");
    state.filters[k] = k === "discountMin" ? 0 : k === "endingSoon" ? false : v;
    return fetchData();
  }
  if (e.target.closest("#resetFiltersBtn") || e.target.closest("#resetDrawerBtn")) {
    resetAllFilters();
    return fetchData();
  }
  if (e.target.closest("#openDrawerBtn")) {
    document.getElementById("filterDrawerContent").innerHTML = renderFiltersMarkup(true);
    document.getElementById("filterDrawer").classList.remove("hidden");
    return;
  }
  if (e.target.closest("#closeDrawerBtn") || e.target.closest("#applyDrawerBtn") || e.target.id === "filterDrawer") {
    document.getElementById("filterDrawer").classList.add("hidden");
    return;
  }
  const mvert = e.target.closest("[data-mvert]");
  if (mvert) { state.filters.vertical = mvert.getAttribute("data-mvert"); return fetchData(); }
  const nav = e.target.closest("[data-nav]");
  if (nav) { location.hash = `#${nav.getAttribute("data-nav")}`; return; }
  if (e.target.closest("#loadMoreOffersBtn")) { state.offerLimit += 48; return render(); }
  if (e.target.closest("#loadMoreMerchantsBtn")) { state.merchantLimit += 40; return render(); }
  if (e.target.closest("#closeModalBtn") || e.target.id === "offerModal") {
    document.getElementById("offerModal").classList.add("hidden");
    return;
  }
  const copy = e.target.closest("[data-copy]");
  if (copy) { await navigator.clipboard?.writeText(copy.getAttribute("data-copy")); showToast(t("copied")); return; }
  const rep = e.target.closest("[data-report]");
  if (rep) { await fetch(`./api/offers/${encodeURIComponent(rep.getAttribute("data-report"))}/report-expired`, { method: "POST" }); showToast(t("reported")); return; }
  if (e.target.closest("#runPipelineBtn")) {
    const res = await fetch("./api/admin/run-pipeline", { method: "POST" });
    if (res.ok) { showToast(t("running")); state.admin.pipelineRunning = true; render(); setTimeout(fetchData, 6000); }
    return;
  }
  const card = e.target.closest("[data-offer-id]");
  if (card) openOfferModal(card.getAttribute("data-offer-id"));
});

document.addEventListener("change", (e) => {
  if (e.target.id === "sortSelect") { state.filters.sort = e.target.value; fetchData(); }
  if (e.target.id === "merchantSortSelect") { state.merchantSort = e.target.value; fetchData(); }
});

document.addEventListener("submit", async (e) => {
  if (e.target.id === "submitForm") {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.target).entries());
    const res = await fetch("./api/submit-offer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    if (res.ok) { showToast("Offer analyzed & published!"); location.hash = "#discover"; await fetchData(); }
  }
});

let searchTimer;
document.getElementById("globalSearch").addEventListener("input", (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => { state.filters.q = e.target.value; fetchData(); }, 240);
});
document.getElementById("langToggle").addEventListener("click", () => {
  state.lang = state.lang === "en" ? "ar" : "en";
  localStorage.setItem("jd_lang", state.lang);
  render();
});
document.getElementById("themeToggle").addEventListener("click", () => {
  state.theme = state.theme === "light" ? "dark" : "light";
  localStorage.setItem("jd_theme", state.theme);
  applyLocaleAndTheme();
});
window.addEventListener("hashchange", () => {
  state.tab = (location.hash || "#discover").slice(1) || "discover";
  render();
});

fetchData();
