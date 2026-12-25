# Product Requirements Document (PRD) — Jeddah Offers Discovery App

**Version:** 1.0 (Pre-Design Draft)  
**Working Name:** *Jeddah Deals / عروض جدة* (final brand TBD)  
**Geography:** Jeddah, Saudi Arabia  
**Languages:** Arabic (RTL, default or user-selectable) & English (LTR)  
**Currency & Timezone:** SAR (ر.س) · `Asia/Riyadh` (UTC+3)

---

## 1. Vision & Problem Statement

Jeddah has thousands of restaurants, cafés, clinics, salons, gyms, and local service providers posting daily limited-time offers—**scattered across Instagram flyers, TikTok videos, X threads, Snapchat Stories, Facebook pages, Reddit tips, and Google listings**. Most deals expire within days, details are buried inside Arabic/English promo images, and users have no single place to compare active offers by **merchant, cuisine, service type, price range, district, or expiry date**.

**Vision:** Build a **self-updating, zero-human-intervention** offers aggregator for Jeddah that automatically discovers, extracts, categorizes, deduplicates, and displays every active food & service deal—grouped cleanly by restaurant/business and filterable in seconds.

---

## 2. Target Users

| Persona | Goal | Key Needs |
| :--- | :--- | :--- |
| **Daily Diners & Families** (Jeddah residents) | Find lunch/dinner/weekend combos nearby without scrolling 20 Instagram pages | Filter by cuisine, price range (`$–$$$$`), district, dine-in/delivery, expiring today |
| **Service Seekers** | Find active promos for dental/skin clinics, salons/spas, gyms, car wash, home cleaning | Filter by service category/subcategory, package price, valid days/hours |
| **Bargain Hunters / Students** | Catch flash deals, BOGO, opening promos, seasonal offers (Ramadan, National Day, Eid, White Friday) | Sort by biggest discount / ending soon, save favorites, get expiry alerts |
| **Tourists & Expats** | Discover reputable Jeddah spots with current offers in English | Bilingual AR/EN view, ratings from Google, map view, clear price transparency |
| **Local Merchants (Phase 2)** | Claim profile, verify/correct offers, submit Snapchat/exclusive deals | Self-serve "Submit Offer Link" & analytics (views, clicks) |

---

## 3. Core Taxonomy & Filtering Architecture

Everything is organized under **two top-level verticals**, with every offer **grouped under its parent Restaurant / Business profile**.

### 3.1 Vertical 1: Food & Dining (`food`)
- **Type of Restaurant / Venue:** Fast Food, Casual Dining, Fine Dining, Specialty Café, Bakery & Desserts, Juice & Ice Cream, Food Truck, Cloud Kitchen, Hotel Buffet / Lounge, Catering, Family Section / Traditional.
- **Cuisine:** Saudi / Khaleeji, Levantine (Lebanese/Syrian/Jordanian), Yemeni (Mandi/Madhbi), Egyptian, Turkish, Indian / Pakistani, Asian (Chinese/Thai/Korean), Japanese / Sushi, Italian / Pizza, Burgers, Fried Chicken / Broast, Seafood (Jeddah specialty), American / Steakhouse, Mexican, Healthy / Keto / Vegan, Desserts & Pastries, Coffee & Tea.
- **Meal / Occasion:** Breakfast, Lunch, Dinner, Late Night, Iftar/Suhoor (seasonal), Weekend Brunch, Family Meal, Group/Office Platter.
- **Fulfillment:** Dine-in, Takeaway, Delivery, Drive-thru, App-only.

### 3.2 Vertical 2: Services (`service`)
- **Beauty & Wellness:** Men's Barbershops, Women's Salons, Spas & Massage, Nails & Lashes.
- **Health & Clinics:** Dental, Dermatology & Aesthetics, Laser/Skincare, Optical, Physiotherapy, Labs & Checkups.
- **Fitness & Sports:** Gyms & Memberships, Padel/Football Courts, Personal Training, Yoga/Pilates.
- **Automotive:** Car Wash & Detailing, Tinting & Protection, Oil Change & Maintenance, Tires, Rentals.
- **Home & Cleaning:** Deep Cleaning, AC Maintenance, Pest Control, Laundry & Dry Cleaning, Moving.
- **Entertainment & Activities:** Theme Parks, Escape Rooms, Bowling/Gaming, Corniche/Boat Trips, Kids Play Areas.
- **Retail & Lifestyle:** Perfumes & Oud, Fashion & Abayas, Electronics, Flowers & Gifts, Photography, Tailoring.
- **Education & Pet Care:** Courses/Workshops, Pet Grooming & Vet Clinics.

### 3.3 Universal Offer Filters
- **Price Range (Merchant Tier):**
  - `SAR 1` (`$`) — Budget (avg < 35 SAR/person or entry service < 100 SAR)
  - `SAR 2` (`$$`) — Moderate (35–80 SAR / 100–300 SAR)
  - `SAR 3` (`$$$`) — Upscale (80–180 SAR / 300–750 SAR)
  - `SAR 4` (`$$$$`) — Luxury (180+ SAR / 750+ SAR)
- **Offer Price / Discount Filter:** Under 25 / 50 / 100 SAR; 20%+ / 30%+ / 50%+ off; BOGO (`1+1`); Free Delivery; Bundle.
- **Offer Status & Time Window:** Live Now, Ending Today, Ending This Week, Starting Soon (Upcoming), Weekend Only, Weekday Only, Ongoing / Verify.
- **Location (Jeddah Districts):** Al Rawdah, Al Hamra, Al Salamah, Al Shatie (Corniche), Tahlia (Al Andalus), Al Khalidiyah, Al Zahra, Obhur (North/South), Al Balad, Al Muhammadiyyah, Al Naeem, Al Bawadi, Al Marwah, Al Aziziyah, Al Hamdaniyah, + **"Near Me" radius** (1 / 3 / 5 / 10 / 20 km).
- **Source Verified:** Instagram, TikTok, X, Google, Facebook, Reddit, Multi-Source Verified (2+ platforms).
- **Rating:** 4.0+, 4.5+ (from Google directory).

---

## 4. Functional Requirements

### 4.1 Consumer App (Must-Have MVP — P0)
1. **Merchant-Grouped Discovery (Core requirement):**
   - Every offer links to its parent **Merchant** entity.
   - Users can browse either **Offers Feed** (one card per active deal, showing merchant badge) OR **By Restaurant / Business** (merchant card showing active offer count, e.g., `"3 active offers"`, expanding into all active & upcoming deals for that business).
2. **Offer Card Details:**
   - Merchant name, logo/avatar, primary photo/flyer thumbnail, district, rating.
   - Clear bilingual headline (e.g., `"Buy 1 Get 1 Burger Meal"` / `"وجبة برجر 1+1"`).
   - Offer price (`SAR`), original price (if known), discount badge (`30% OFF`, `BOGO`).
   - **Validity window:** Start date, End date, countdown badge (`"Ends in 2 days"` / `"Starts tomorrow"` / `"Ongoing — posted 3d ago"`).
   - Fulfillment tags (Dine-in / Delivery / Coupon code copy button).
   - Source proof chips (clickable links back to original IG/TikTok/X/Google/Reddit post).
   - Confidence / Freshness indicator (`Verified 2+ sources`, `Last checked today`).
3. **Search & Multi-Facet Filter Drawer:**
   - Instant bilingual search (matches merchant name AR/EN, dish/service keyword, cuisine, district, coupon code).
   - Toggle **Food | Services | All**, price tier chips, cuisine/service type chips, district/radius selector, status chips (`Ending Soon`, `New Today`, `Upcoming`).
   - Sorting: `Ending Soon`, `Newest`, `Highest Discount`, `Lowest Price`, `Top Rated`, `Nearest`.
4. **Merchant Profile Page:**
   - Header: cover, logo, category, cuisine/service tags, price tier, Google rating, opening hours, social handle icons, branches map.
   - Tabs: **Active Offers**, **Upcoming Offers**, **Expired Archive** (builds trust & SEO), **Branches & Info**.
   - Action buttons: Directions (Google Maps), Call, Original Social Profile, Share, Save/Follow Merchant, **Report Expired / Claim Listing**.
5. **Interactive Map View:**
   - Cluster pins across Jeddah color-coded by Food vs. Service, showing price tier or discount badge.
   - Filter sync between map viewport and bottom sheet list.
6. **Bilingual RTL/LTR Switching:**
   - Full Arabic RTL and English LTR mirroring (layout, icons, typography, numerals option).
7. **Zero-Login Core Experience:**
   - Full browsing, searching, filtering, and map exploration without forcing account creation.

### 4.2 Retention & Growth (P1)
- **Saved Offers & Followed Merchants** (local storage for guests, synced with optional account).
- **Expiry & New-Deal Alerts** (Web Push / WhatsApp / Email digest: *"3 new offers in Al Rawdah matching Burgers under 50 SAR"*).
- **Collections / Curated Feeds (Auto-Generated):** *"Top 50% Off This Weekend"*, *"Lunch Under 35 SAR"*, *"New Jeddah Openings"*, *"Ramadan Iftar Offers"*.
- **Quick Share Cards:** One-tap share to WhatsApp/X/IG with offer summary & link.

### 4.3 Autonomous Backend & Admin Visibility (P0/P1)
- **Zero-intervention daily schedule (`Asia/Riyadh`):**
  - `04:00 AST`: Primary ingestion sweep (`hot` + due `warm`/`cold` profiles + hashtag discovery + Google updates).
  - `12:00 AST`: Light midday flash-deal pulse (`hot` sources + X/Reddit real-time keywords).
  - **Hourly:** Auto-expire offers past `end_at`; activate offers whose `start_at` arrived.
  - **Weekly (Sun 02:00 AST):** Incremental Google Places directory refresh & website social-link discovery.
- **Automated Quality Guardrails:**
  - Confidence gating (`≥0.80` auto-publish; `0.55–0.79` second-pass AI verification; `<0.55` quarantine).
  - Cross-platform deduplication merges identical flyers into one offer with multiple source links.
  - Anomaly alerts (only notifies operator if platform yield drops >50% or daily spend cap hits 90%).
- **Internal Admin / Pipeline Health Dashboard (`/admin` — read-only monitor, no daily manual entry required):**
  - Ingestion run status per platform (fetched / parsed / published / deduped / quarantined / failed).
  - Spend tracker (scraping + LLM + Maps API cost/day vs cap).
  - Auto-discovered handles queue (with confidence & tier).
  - Quarantine inspector & user-reported expired flags (optional override only).
- **Phase 2 Merchant Portal:**
  - Simple self-serve page where restaurants submit an offer URL (including Snapchat links!) or structured offer form; verified automatically & published.

---

## 5. Core Data Model (High-Level Schema)

| Entity | Key Fields |
| :--- | :--- |
| **`merchants`** | `id`, `name_ar`, `name_en`, `slug`, `vertical` (`food`/`service`), `primary_type`, `cuisines[]`, `service_types[]`, `price_tier` (`1..4`), `google_place_id`, `google_rating`, `review_count`, `logo_url`, `website_url`, `verified_status`, `last_synced_at` |
| **`branches`** | `id`, `merchant_id`, `branch_name`, `district`, `address`, `lat`, `lng`, `opening_hours_json`, `phone` |
| **`social_sources`** | `id`, `merchant_id` (nullable until matched), `platform` (`instagram`, `tiktok`, `x`, `facebook`, `reddit`, `snapchat`, `google`, `web`), `handle`, `profile_url`, `priority_tier` (`hot`/`warm`/`cold`), `last_crawled_at`, `consecutive_failures`, `avg_offer_yield` |
| **`raw_posts`** | `id`, `source_id`, `platform`, `external_post_id`, `post_url`, `caption`, `media_urls[]`, `cached_media_keys[]`, `content_hash`, `published_at`, `fetched_at`, `parse_status` |
| **`offers`** | `id`, `merchant_id`, `branch_ids[]` (empty = all Jeddah branches), `title_ar`, `title_en`, `description_ar`, `description_en`, `offer_type`, `offer_price_sar`, `original_price_sar`, `discount_percent`, `coupon_code`, `fulfillment[]`, `valid_days[]`, `valid_hours_window`, `start_at`, `end_at`, `date_precision` (`exact`/`inferred`/`ongoing_ttl`), `status` (`upcoming`/`active`/`expired`/`quarantined`), `confidence_score`, `embedding` (`vector`), `thumbnail_key`, `is_featured_auto` |
| **`offer_sources`** | `offer_id`, `raw_post_id`, `platform`, `source_url`, `evidence_quote`, `discovered_at` (enables multi-source verification!) |
| **`categories`** | `id`, `parent_id`, `vertical`, `slug`, `name_ar`, `name_en`, `icon` |
| **`ingestion_runs`** | `id`, `platform`, `started_at`, `finished_at`, `items_fetched`, `offers_published`, `offers_deduped`, `quarantined`, `errors_count`, `estimated_cost_usd`, `status` |

---

## 6. Non-Functional Requirements

- **Performance:** Home feed LCP < 2.0s on 4G; search & facet filtering < 250 ms.
- **Reliability:** Graceful degradation—if scraping fails on one platform today, the app continues serving active offers seamlessly and retries via fallback provider.
- **Localization:** Native RTL/LTR CSS logical properties (`ms-`, `me-`, `ps-`, `pe-`), clean Arabic font pairing (e.g., *IBM Plex Sans Arabic* / *Cairo* / *Tajawal*) with *Inter* / *Plus Jakarta Sans* for Latin/numerals.
- **Freshness Transparency:** Every offer shows *"Posted Xh ago"* and *"Ends [date]"* or *"Ongoing — verify with merchant"* so users never waste a trip on stale deals.
- **Compliance & Privacy:** Zero PII scraping (Saudi PDPL aligned), source link-back attribution, takedown/report flow, rate-limited & budget-capped daily jobs.

---

## 7. Phased Rollout Roadmap

| Phase | Scope | Outcome |
| :--- | :--- | :--- |
| **Phase 0: Planning & PRD** *(Current)* | Feasibility check, taxonomy, architecture, PRD | Aligned blueprint & locked MVP scope |
| **Phase 1: Figma Design System & Flows** *(Next)* | Design tokens (AR/EN), responsive mobile + desktop screens, component library, interactive prototype | Developer-ready Figma designs before coding |
| **Phase 2: Autonomous Pipeline + Web MVP** | Jeddah Places directory seed + IG, TikTok, X, Reddit adapters + Gemini multimodal extraction + Next.js PWA | Live zero-intervention Jeddah Food & Services offers site |
| **Phase 3: Multi-Platform Expansion** | Facebook + Google Posts/SERP offers + Alerts (Push/Email/WhatsApp) + Auto-collections + Merchant self-submit portal (bridges Snapchat gap!) | Full coverage + retention loops |
| **Phase 4: Scale & Monetization** | Native iOS/Android (Expo), Featured Merchant placements, Promo Analytics, Expansion to Riyadh / Khobar / Makkah | Revenue-ready KSA-wide platform |

---

## 8. Success Metrics (KPIs)

- **Coverage:** Number of unique active Jeddah merchants with ≥1 live offer (target: 500+ in 60 days, 2,000+ in 6 months).
- **Extraction Accuracy:** ≥ 92% accuracy on price, discount, start/end dates, and merchant match (measured by periodic random sampling audit).
- **Automation Reliability:** ≥ 98% of scheduled daily runs completing without human action.
- **Freshness:** Median lag from merchant post → live in app < 24 hours (`hot` sources < 12 hours).
- **User Trust:** User-reported "expired/wrong offer" rate < 3% of offer views.

---

## 9. Figma Design Handoff Inventory (Ready for Next Phase)

Before writing application code, the Figma workspace should include:

### A. Design System Foundations
- Color palette (light mode + optional dark mode; high-contrast offer badges: *Ending Soon* coral/red, *New* emerald, *Multi-Source Verified* blue/teal, *Price Tier* neutral).
- Typography scale for **Arabic (RTL)** and **English (LTR)** + SAR price numerals.
- Spacing grid, radius tokens, elevation/shadows, icon set (food cuisines & service types).

### B. Core Screens (Mobile 390px + Desktop 1440px, with key AR RTL mirrors)
1. **Home / Discovery Feed** (Food | Services segmented switch, quick category chips, "Ending Today" carousel, "New Today", "Top Verified Offers", "Browse by Restaurant/Business").
2. **Explore / Browse by Merchant** (Grouped cards showing restaurant/business logo, rating, price range, district, active offer count, preview offer strip).
3. **Search & Faceted Filter Drawer** (Cuisine, restaurant type, service type, price tier `$–$$$$`, district/radius, start/end validity, fulfillment, source platform).
4. **Offer Detail Page / Sheet** (Flyer preview, Arabic/English offer terms, countdown timer, start/end dates, coupon code copy, branch applicability, clickable multi-source proof links, Report Expired).
5. **Merchant / Restaurant Profile Page** (Hero, hours, map pin, Active / Upcoming / Expired tabs, all social handles).
6. **Interactive Jeddah Map View** (District clusters, Food/Service pin states, bottom sheet sync).
7. **Saved Offers & Alerts** (Favorites, followed merchants, alert preferences).
8. **Empty / Error / Loading Skeleton States** (including "No active offers for this filter today — showing nearest alternatives").
9. **Merchant Self-Submit Modal** *(lightweight placeholder for Phase 3 Snapchat/exclusive deal intake)*.
10. **Admin Pipeline Health Dashboard** (Desktop-only: per-platform daily run cards, auto-published vs quarantined, spend vs budget cap, error alerts).

---

## 10. Open Decisions Needed Before Figma Design

1. **First Platform Target:** Responsive Web App / PWA first (fastest SEO + works on iPhone/Android), or Native Mobile App (iOS/Android) first?
2. **Default Language & Visual Vibe:** Arabic-first (with English toggle) or bilingual switcher equally weighted? Modern clean marketplace (like HungerStation/Noon clean cards) or bold deal-hunter energy (bright badges/countdowns)?
3. **MVP Platform Priority:** Start Phase 2 with the highest-ROI automated sources (**Google directory + Instagram + TikTok + X + Reddit**) and add Facebook + Google Posts + Merchant self-submit (Snapchat bridge) right after?
4. **Monthly Operating Budget Comfort:** Target lean MVP (~\$200–\$400/mo infra + APIs) or aggressive full-city coverage from day 1 (~\$800–\$2,000/mo)?
5. **Brand Name & Color Preference:** Do you already have a name/logo/colors in mind, or should we propose 3 options for the Figma design system?
