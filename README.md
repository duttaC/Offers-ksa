# Jeddah Deals · عروض جدة

Autonomous daily **Food & Service offers aggregator** for Jeddah, Saudi Arabia — with multimodal AI flyer/image extraction, cross-platform deduplication, bilingual **English (LTR) + Arabic (RTL)** web app, interactive **Leaflet** Jeddah map, and **Ops pipeline health dashboard**.

## Quick Start

```powershell
cd "g:\KSA Offers"
node pipeline/run-daily.mjs   # Run the live ingestion & extraction pipeline now
npm start                     # Start web app + API + built-in 04:00 & 12:00 AST cron
```

- **App:** http://localhost:3080
- **By Restaurant / Business:** http://localhost:3080/#merchants
- **Interactive Jeddah Map:** http://localhost:3080/#map
- **Public Offer Link Bridge (Snapchat/IG/TikTok):** http://localhost:3080/#submit
- **Admin Ops Dashboard:** http://localhost:3080/#admin

## Zero-Intervention Daily Automation (Windows)

```powershell
npm run schedule
```

Registers a Windows Scheduled Task (`JeddahDeals_DailyPipeline`) that runs `pipeline/run-daily.mjs` every day at **04:00 AM and 12:00 PM** automatically.

## Unlocking All Social Platforms + Flyer Image AI (No Personal Passwords)

Copy `.env.example` to `.env` and add **API tokens only** (never personal Instagram/Snapchat/Facebook passwords):

| Key in `.env` | Unlocks |
| :--- | :--- |
| `GEMINI_API_KEY` | **Gemini 2.5 Flash Vision** — reads Arabic & English promotional flyer images + captions into structured JSON (price, discount %, start/end date, coupon code, branch, confidence) |
| `APIFY_TOKEN` | **Instagram** (public profiles, hashtags, flyer images), **TikTok** (hashtags & covers), and **Facebook** (public business pages) without risking personal accounts |
| `GOOGLE_PLACES_API_KEY` | **Google Places API (New)** — seeds thousands of Jeddah listings with ratings, price levels, hours & websites |
| `X_BEARER_TOKEN` | **X / Twitter API v2** — real-time Jeddah offer tweets & flyer images |
| `REDDIT_CLIENT_ID` + `REDDIT_CLIENT_SECRET` | **Reddit OAuth** (`client_credentials`, no user password) — polls `r/jeddah` & `r/saudiarabia` |

> **Snapchat:** Private Stories are login-gated and unsafe for automated personal logins. Use `/#submit` (`POST /api/submit-offer`) to paste any public Snapchat/social offer link or flyer URL — the pipeline auto-extracts and publishes it immediately.

## Docs
- [01-technical-feasibility.md](./docs/01-technical-feasibility.md)
- [02-PRD.md](./docs/02-PRD.md)
- [03-figma-review.md](./docs/03-figma-review.md)
