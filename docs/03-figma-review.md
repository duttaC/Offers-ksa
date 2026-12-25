# Figma Design Review — Jeddah Deals (`عروض جدة`)

**File:** https://www.figma.com/design/GhKePPb0tpJRT7I7KZvp7W  
**Scope Reviewed:** Screenshots captured and visually inspected (`Cover`, `Component Library`, `M1 Home EN`, `M6 Jeddah Map`, `AR1 Home RTL`, `D1 Desktop Discovery Feed`).  
**Not Yet Visually Captured (Starter Plan MCP Rate Limit):** `Foundations Specimen`, `M2`, `M3`, `M4`, `M5`, `M7`, `AR2`, `AR3`, and `D2 Admin Dashboard` — review these directly in Figma once opened.

---

## 1. What Works Well (Strengths)
- **Visual hierarchy & brand identity:** Red Sea Teal (`#0E7C7B`) + Sunset Coral (`#F25C54`) creates strong trust for local commerce while making urgency pills (`BOGO 1+1`, `Ending Today`) pop immediately without looking spammy.
- **Typography pairing:** `Plus Jakarta Sans` (English) and `Cairo` (Arabic) sit comfortably side by side. Arabic line-heights and glyph clarity in `AR1` are legible and crisp.
- **RTL mirroring discipline:** `AR1` properly mirrors the top bar (`عروض جدة` on the right, `EN` pill on the left), search icon placement, segmented control order (`الكل` on the right), price placement, and bottom nav (`الرئيسية` on the right).
- **Source transparency:** Compact multi-source proof badges (`IG`, `TT`, `X`, `G`, `FB`, `RD`) directly on offer cards immediately communicate *why* a user can trust an automatically collected offer.
- **Geographic grounding:** `M6` anchors Jeddah intuitively along the Red Sea coastline with recognizable districts (Obhur, Al Shatie, Al Rawdah, Tahlia St, Al Hamra, Al Balad).

---

## 2. Concrete Design Defects & Improvements (Fix Before Final Handoff)

| Severity | Screen / Component | Issue Found in Inspection | Recommended Fix |
| :---: | :--- | :--- | :--- |
| **Medium** | `Component Library` → `Button` set | The 8th variant (`Ghost / sm`) wraps awkwardly onto a second row because the component set width (`1100px`) is too narrow. | Widen the `Button` set frame to `~1280px` (or arrange intentionally as a `4 × 2` grid: row 1 = `md`, row 2 = `sm`). |
| **Medium** | `M1` & `D1` Offer Cards | Flyer hero banners are currently clean gradient placeholders rather than real flyer/food photography — cards need an unmistakable photo crop + subtle bottom scrim so white overlay pills maintain ≥ 4.5:1 contrast over busy restaurant flyers. | Add a dark gradient scrim (`linear-gradient(180deg, rgba(15,23,31,0.45) 0%, transparent 45%, rgba(15,23,31,0.4) 100%)`) on real flyer image slots, and keep `object-cover` with a click-to-zoom full flyer modal. |
| **Low-Med** | `M1` Category Chips | Right-most chip (`Clinics`) clips abruptly at the 390px edge without a horizontal fade mask, making it look cut off rather than scrollable. | Add a soft right-edge fade mask (and left-edge fade in `AR1` RTL) to signal horizontal scroll. |
| **Low-Med** | `M6` Jeddah Map | Two discount pins (`50% OFF` and `30% OFF`) partially sit over the `AL RAWDAH` / `AL HAMRA` district text labels, reducing map readability. | Offset pins slightly or give active labels a white text halo; in the live app, use Leaflet real map tiles + clustering! |
| **Low-Med** | `AR1` Card Parity | `AR1` is missing the colorful circular source-proof chips (`IG`, `TT`, `X`) shown on `M1` (it only shows text `"موثق · ٣ مصادر"`). | Mirror the exact platform icon chips on Arabic cards for full EN/AR feature parity. |
| **Low** | `D1` Desktop Sidebar | Filter chip groups wrap cleanly, but price tiers (`$–$$$$`) lack brief SAR ranges on hover/tooltip (`$ <35 SAR`, `$$ 35–80 SAR`). | Add subtle tooltips or compact inline hints (`<35`, `35–80`, `80–180`, `180+`) so first-time users know what each tier means. |
| **Low** | `Cover` | Single line `"Jeddah Deals · عروض جدة"` mixes LTR + RTL cleanly, and `"EN/RTL"` breaks mid-slash onto line 2 of the subtitle. | Use non-breaking phrasing (`mobile EN/AR RTL`) or tighten subtitle width so lines break naturally at phrase boundaries. |
| **Missing** | Design States | Dark mode variables were not created due to Starter plan's 1-mode-per-collection limit. | Implement dark mode tokens directly in CSS (`@media` / `[data-theme="dark"]`) in the web app code! |

---

## 3. Applied in the Working Web App
All of the improvements above (real photo scrims, horizontal chip scroll fades, interactive **Leaflet** Jeddah map with real streets/coastline & clustering, EN/AR source-badge parity, clear SAR range labels on `$–$$$$`, and Dark-mode-ready CSS tokens) are built directly into the live working sample in `public/`.
