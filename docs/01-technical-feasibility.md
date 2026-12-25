# Technical Feasibility & Architecture Plan — Jeddah Offers Aggregator

**Date:** December 24, 2026  
**Location Scope:** Jeddah, Saudi Arabia (`Asia/Riyadh`, UTC+3)  
**Languages:** Arabic (RTL) & English (LTR)  
**Core Goal:** Fully automated, daily, zero-human-intervention discovery, extraction, categorization, and publishing of **Food/Restaurant** and **Local Service** offers across Jeddah.

---

## 1. Executive Reality Check: What Is (and Isn't) Possible

Zero-human-intervention **daily operation** is **achievable** for the vast majority of Jeddah offers—**if** you design around real platform constraints instead of assuming every platform offers an open API.

| Source | Jeddah Offer Value | Official API Coverage | Zero-Intervention Feasibility | Realistic Approach |
| :--- | :---: | :--- | :---: | :--- |
| **Instagram** | Very High | Own accounts only (Graph API) | **High** (posts/Reels/highlights) / **Low** (24h Stories) | Managed public-profile actors (e.g., Apify) + hashtag/location discovery + Gemini Vision OCR on flyer images/Reels covers |
| **TikTok** | Very High | Research API restricted (non-commercial) | **High** (public posts/hashtags) | Managed public actors searching Jeddah hashtags (`#عروض_جدة`, `#مطاعم_جدة`, `#jeddahdeals`) + caption & thumbnail/frame extraction |
| **Google Maps / Listings** | Very High | **Places API (New)** gives business directory only — **NO Posts/Offers!** | **High** (directory) / **Medium** (offers) | Seed directory once via **spatial grid sweep** (Places API New) + weekly delta refresh; pull GBP Posts/Offers via approved SERP/Maps providers + optional merchant OAuth |
| **X (Twitter)** | High | Paid API v2 (costly at scale) | **High** | Targeted daily search queries (geo/Arabic/English keywords) via managed search API or API v2 Basic/Pro |
| **Facebook** | Medium | Requires Meta App Review | **Medium-High** | Managed public business page actors targeting chains, hotels, clinics, salons, and entertainment venues |
| **Reddit** | Low-Medium | Official OAuth API (rate-limited) | **Very High** | Scheduled poll of `r/jeddah` and `r/saudiarabia` for deal threads & community verification |
| **Snapchat** | Very High (KSA) | No public offers/story API | **Low (Closed Ecosystem)** | Ephemeral, encrypted, login-gated Stories **cannot** be reliably scraped autonomously. Cover public Spotlight/public profiles best-effort + capture cross-posts from IG/TikTok + merchant self-submit webhook |

### Key Takeaway
- **Do not** build custom raw Playwright scrapers for Instagram/TikTok/Facebook/Snapchat yourself. They break weekly due to TLS fingerprinting, IP blocks, and DOM changes—which destroys "zero human intervention."
- **Do** use a **Provider Adapter Layer** backed by maintained managed scrapers/APIs (e.g., Apify, Bright Data, SerpApi/Outscraper) plus **official APIs** where available (Reddit, Google Places API New for the master directory, Merchant OAuth).
- **Bonus high-signal sources** (strongly recommended for Phase 2): public promotional feeds from local delivery/deal aggregators (where legally permitted), restaurant websites/menus, and a **zero-effort merchant submission link** (merchants paste a post/offer link and AI auto-parses and publishes it).

---

## 2. How "Google's Thousands of Listings" Actually Works

The **Google Places API (New)** has two critical design constraints:
1. **No Offers/Posts field:** It returns static/core metadata (`displayName`, `formattedAddress`, `location`, `primaryType`, `types`, `priceLevel`, `rating`, `websiteUri`, `nationalPhoneNumber`, `regularOpeningHours`, `reviews`). It does **not** return Google Business Profile Posts or Offers.
2. **Hard 60-result cap per Text Search:** Max 20 places/page × 3 pages = 60 results per query. And the old $200/month universal Google Maps credit no longer exists—pricing is per-SKU free allowance (e.g., Pro: 5,000 free/mo then ~$32/1k; Enterprise: 1,000 free/mo then ~$35/1k; Essentials IDs-only: free).

### Recommended Strategy (Fast + Cost-Controlled)
1. **Master Directory Seed (Run Once + Monthly Refresh):**
   - Divide Jeddah's urban footprint (~1,600 km² metro, ~400 km² dense commercial core) into a **multi-resolution geospatial grid** (tight 1 km cells in high-density districts like Al Rawdah, Al Salamah, Tahlia, Al Hamra, Al Shatie, Al Balad, Al Khalidiyah; 3–5 km cells in outer districts like Obhur, Al Hamdaniyah, Briman).
   - First query **Essentials (IDs only)** (`$0`) to collect unique `place_id`s across food & service categories.
   - Then hydrate **new/changed** IDs only once into the `merchants` table (store `price_level`, coordinates, district, hours, website, social links found on website!).
2. **Daily Social Handle Discovery Loop:**
   - Crawl each merchant's `websiteUri` (if available) once to auto-extract official Instagram, TikTok, X, Snapchat, and Facebook links.
   - Supplement with Google Search/SERP queries (`"<restaurant name>" Jeddah instagram`) and social hashtag sweeps (`#عروض_جدة`, `#jeddahoffers`).
   - Save discovered handles in a `social_sources` registry with a `priority_tier` (`hot` = posts offers frequently → check daily; `warm` → check every 2–3 days; `cold` → weekly).
3. **Google Business Profile Offers/Posts:**
   - Query GBP updates via a managed Maps/SERP provider for high-priority merchants, with strict daily budget caps.
   - Pair with website `/offers`, `/promotions`, `/menu` page checks for major chains and clinics.

---

## 3. End-to-End Autonomous Architecture

```mermaid
flowchart TD
    subgraph S1["1. Discovery Layer (Weekly / Daily)"]
        D1["Jeddah Geo-Grid<br/>(Places API New)"]
        D2["Website Link Extractor<br/>(IG/TikTok/X/FB/Snap)"]
        D3["Hashtag & Keyword Sweeps<br/>(#عروض_جدة, #jeddahdeals)"]
        D4["Merchant Self-Submit<br/>(Optional Phase 2)"]
    end

    subgraph S2["2. Ingestion Layer (Daily 04:00 AST)"]
        A1["Adapter: Instagram"]
        A2["Adapter: TikTok"]
        A3["Adapter: X & Reddit"]
        A4["Adapter: Facebook"]
        A5["Adapter: Google Posts/Web"]
        A6["Raw Object Storage<br/>(Media + JSON + Hash Dedupe)"]
    end

    subgraph S3["3. Multimodal AI Pipeline"]
        M1["Language + Flyer Filter<br/>(Is this a real offer?)"]
        M2["Vision + Text Extractor<br/>(Gemini Structured JSON)"]
        M3["Entity Resolution<br/>(Match to Merchant + Branch)"]
        M4["Semantic Deduplication<br/>(pgvector Cross-Platform Merge)"]
        M5["Confidence Gate & TTL<br/>(Auto-Publish vs Quarantine)"]
    end

    subgraph S4["4. Storage & Serving"]
        DB[("PostgreSQL + pgvector<br/>(PostGIS Optional)")]
        IDX["Search Index<br/>(Meilisearch / Typesense)"]
        API["Backend API"]
        APP["Bilingual Web/PWA & Mobile<br/>(AR RTL / EN LTR)"]
        OBS["Health Monitor &<br/>Circuit Breakers"]
    end

    S1 --> S2
    A1 & A2 & A3 & A4 & A5 --> A6
    A6 --> M1 --> M2 --> M3 --> M4 --> M5
    M5 --> DB
    DB --> IDX --> API --> APP
    S2 -.metrics & errors.-> OBS
    M5 -.quarantine ratio.-> OBS
```

### Why Multimodal AI Is Non-Negotiable for Jeddah
In Jeddah, most restaurant and salon offers are **NOT in text captions**. They are designed graphic flyers (Arabic calligraphy + stylized English numbers like `"29 ريال"`, `"1+1"`, `"خصم 30%"`, `"حتى نهاية الشهر"`) inside Instagram carousels, Reels thumbnails, or TikTok videos.
- **Step 1 (Cheap pre-filter):** Skip posts older than lookback window or duplicate content hashes.
- **Step 2 (Multimodal extraction):** Send caption + flyer image(s) + metadata to a fast vision LLM (e.g., Gemini Flash tier) with strict JSON schema output:
  - `is_offer` (boolean)
  - `offer_title_ar`, `offer_title_en`
  - `offer_type` (`percentage_off`, `fixed_price`, `bogo`, `bundle_meal`, `free_delivery`, `cashback`, `free_item`, `service_package`, `flash_deal`)
  - `discount_value` / `offer_price_sar` / `original_price_sar`
  - `start_at` (ISO date/time or inferred from `posted_at`), `end_at` (explicit or `null` + `validity_notes` such as `"valid Mon-Wed 12pm-4pm"`)
  - `terms` (`dine_in`, `takeaway`, `delivery`, `app_only`, `coupon_code`, `branches`)
  - `category` (`food` | `service`), `subcategories`, `cuisines`
  - `extraction_confidence` (`0.0–1.0`)
  - `evidence_quote` (exact Arabic/English snippet supporting the extracted price/date)
- **Step 3 (Cross-Platform Deduplication):** When Al Baik or a Jeddah salon posts the *same* flyer on IG, TikTok, and X, combine normalized merchant ID + discount type/price + embedding similarity (`pgvector`) into **one offer card** with multiple verified source links (`Instagram ✓ · TikTok ✓`).

### Achieving True Zero Human Intervention
1. **Adaptive Polling Tiers:** Don't scrape 10,000 dormant profiles every day. Tier by posting frequency (`hot` daily, `warm` 2–3×/wk, `cold` weekly) + hashtag discovery catches newly active accounts automatically.
2. **Confidence-Gated Auto-Publishing:**
   - `confidence ≥ 0.80` + valid merchant match + sensible price/date → **Auto-publish live**.
   - `0.55–0.79` → Publish only if cross-confirmed by a second source, otherwise **re-parse with stronger model** once before dropping.
   - `< 0.55` → Auto-quarantine (never pollutes the user feed).
3. **Automatic Expiry Rules:**
   - Explicit `end_at` → Auto-expire at `23:59:59 AST` on that date.
   - Relative date phrases (`"اليوم فقط"`, `"هذا الويكند"`, `"حتى نفاد الكمية"`) → Resolve relative to `post.published_at` in `Asia/Riyadh`.
   - No end date stated → Apply category TTL (e.g., food flash offer = 7 days, ongoing lunch combo = 30 days, service package = 30 days) and mark as `"Ongoing / Verify with merchant"` with the post date visible.
4. **Provider Failover & Circuit Breakers:**
   - If an actor/API fails 3× or returns 0 posts unexpectedly, auto-switch to fallback provider and trigger an email/Slack alert—while keeping all existing valid offers live.
5. **Hard Daily Budget Cap:**
   - Track scraping & LLM token spend per run; abort non-critical discovery sweeps if daily spend threshold is reached.

---

## 4. Recommended Tech Stack

| Layer | Recommended Choice | Why |
| :--- | :--- | :--- |
| **Frontend (Design → Build)** | **Next.js (App Router) + TypeScript + Tailwind CSS** (responsive PWA first) | Fast SEO for Jeddah searches (`"Jeddah burger offers"`), native RTL/LTR support, single codebase for desktop & mobile web. Optionally wrap/expand to **Expo React Native** in Phase 3. |
| **Database** | **PostgreSQL** (Supabase / Neon / Managed RDS) + **`pgvector`** + **PostGIS** (optional) | Relational model for merchants/branches/offers + vector dedupe + radius/district filtering. |
| **Search & Facets** | **Meilisearch** or **Typesense** (or Postgres FTS in MVP) | Instant bilingual AR/EN typo-tolerant search & multi-facet counts (cuisine, price range, district, expiring today). |
| **Job Orchestration** | **Trigger.dev** or **Inngest** (with Cron in `Asia/Riyadh`) | Durable retries, step timeouts, concurrency limits, visual run logs, zero server babysitting. |
| **Scraping Adapters** | **Apify** / **Bright Data** / **SerpApi** + official **Google Places API (New)** & **Reddit API** | Offloads anti-bot maintenance so daily runs stay automated. |
| **AI Extraction** | **Gemini Flash** (bulk multimodal extraction) + **Gemini Pro** (ambiguous re-check) | Strong Arabic/English OCR + native structured JSON output at low cost per flyer. |
| **Object Storage** | **S3 / Cloudflare R2** | Cache offer thumbnails/flyers (social CDN URLs expire in hours!). |
| **Observability** | **Sentry** + internal `/admin/pipeline` health page | Instant visibility into per-platform yield, failures, spend, and expiry counts. |

---

## 5. Rough Monthly Operating Cost Estimate (MVP → Scale)

| Component | MVP (~500 active sources, ~100k offers/yr) | Scaled (~3,000+ active sources + Google sweeps) |
| :--- | :---: | :---: |
| Hosting + Postgres + Storage + Search | \$40–\$100 / mo | \$150–\$350 / mo |
| Google Places API (New) (seeded once, delta refresh) | \$0–\$50 / mo | \$50–\$150 / mo |
| Managed Social & SERP Actors (IG, TikTok, X, FB, Maps Posts) | \$150–\$400 / mo | \$500–\$1,500+ / mo |
| Multimodal AI Extraction (flyers + captions, pre-filtered) | \$20–\$80 / mo | \$100–\$300 / mo |
| **Total Estimate** | **~\$210–\$630 / mo** | **~\$800–\$2,300+ / mo** |

*(Actual cost scales directly with how aggressively you poll cold/warm profiles and whether video frame sampling is enabled.)*

---

## 6. Legal, Privacy & Platform Compliance (Saudi Arabia)

1. **Saudi Personal Data Protection Law (PDPL — enforced by SDAIA):**
   - Strictly restrict scraping & storage to **commercial/public business offer data** (merchant names, branch locations, commercial contact lines, promo prices, dates).
   - **Strip PII immediately at ingestion:** never store commenter usernames, personal phone numbers of individuals, or personal social profiles.
   - Check **cross-border transfer rules** (store KSA-resident personal user data—if users create accounts—in Saudi/compliant regions or under SDAIA-compliant SCCs/safeguards).
2. **Copyright & Attribution:**
   - Do **not** republish full copyrighted commercial artwork as your own content without attribution. Store small compressed preview thumbnails for UX and **always link back to the original source post/profile** + display merchant name and date posted.
   - Provide a simple **"Report / Remove / Claim Listing"** link on every merchant page.
3. **Platform Terms of Service:**
   - Never bypass login walls, DMs, private profiles, or anti-bot CAPTCHAs directly. Use public logged-out data, official APIs, and licensed/maintained providers, and consult Saudi legal counsel prior to commercial monetization.
