# Citizen Mobile Walkthrough & UX Audit (`390×844` Viewport)

**Date:** 2026-12-22  
**Tester Perspective:** First-time visitor / student on mobile phone (`390×844`, `http://localhost:3000`)  
**Goal:** Walk every route end-to-end, log every functional, console, layout, and UX gap, and track all fixes.

---

## 1. Walkthrough Results by Route (Initial Audit)

| Route | HTTP | Initial Status | Key Findings |
| --- | --- | --- | --- |
| `/` (Home) | 200 | Minor polish needed | Search & `Go` work; `type="search"` shows duplicate clear (`×`) icon; `Start:` label & placeholder clip on `390px`; `"Navigate"` bottom tab looks always active. |
| `/navigate` (Guided Navigation) | 200 | **Major missing UX + Sync bugs** | Voice/text step-by-step works, **but there is NO Uber-like 2D live route map on the screen**. Scanning `/scan/tp-floor-1-lift` left stale `Start: GATE` label & showed raw `floor-1-wp-lift` node ID in Step 1. `End` leaves stale chat history & `?to=` URL param. |
| `/map` (Campus Map) | 200 | Moderate polish needed | Red pin, search & floor switcher work, but ground POIs (`Workshop 001`, `Canteen 006-B`) collide with Floor 1 room labels (`102`); red pin stem overlaps `113`; Outdoor fallback shows `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` env var name; floating map controls overlay the Outdoor fallback card. |
| `/plans` (Campus Plans) | 200 | **Major mobile layout issues** | Bottom room card's `"Set as Start"` & `"Navigate Here"` buttons sit hidden behind bottom nav bar; `AICTE PDF` (`floor-6.jpg`) renders upside down and lacks zoom/pan; `Traced SVG` title overlaps `609` and lacks zoom/pan; Legend covers bottom-right `+`/`-`/`Reset` buttons; floor tabs clip on 390px; Legend shows internal provisional note. |
| `/scan` & `/scan/[touchpointId]` | 200 | **Runtime ConsoleError** | Next.js 16 `cacheComponents` error because `await params` ran outside `<Suspense>` in `app/scan/[touchpointId]/page.js`. Copy mentions `"BarcodeDetector"`; `"QR Signage Admin →"` arrow wraps. |
| `/more` (Settings) | 200 | Minor polish needed | All settings/accessibility toggles work cleanly; label says `"ElevenLabs Voice Profile"` (vendor jargon for normal citizen). |
| `/admin` (QR Signage Admin) | 200 | Moderate fix needed | Passcode gate reveals `"vppcoe-admin"` in placeholder; QR graphic uses a non-standard decorative pattern instead of a real scannable QR code matrix; refresh icon lacks `aria-label`. |
| `/campus` (3D View) | 200 | **Severe header overlap** | WebGL 3D works cleanly, but on `390px` the centered `"← Smart Navigator"` pill overlaps the top-right HUD toolbar, which overlaps the top-left `VPPCOE&VA` status card. |

---

## 2. Prioritized Fix Plan & Tracking (All Fixed & Verified)

- [x] **Fix 1 — Uber-Like Mobile 2D Live Navigation Map (`/navigate`):** Added [`components/app/UberRouteMap.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/app/UberRouteMap.jsx) directly inside `/navigate` (`GuidedNavigateView.jsx`) with floor pills, auto-follow on active step across floor transitions, green Start pin, pulsing blue current-step marker, corridor route polyline with directional arrows, red Destination pin, zoom/pan controls, and mobile-friendly bottom step buttons (`Prev`, `Repeat`, `Next Step`).
- [x] **Fix 2 — Next.js 16 `<Suspense>` Fix on `/scan/[touchpointId]`:** Moved `await params` inside `TouchpointLoader` wrapped in `<Suspense>` in [`app/scan/[touchpointId]/page.js`](file:///c:/Users/VANITA/Desktop/Quasar/app/scan/%5BtouchpointId%5D/page.js), eliminating the runtime console error.
- [x] **Fix 3 — Touchpoint Start Sync & Human-Readable Step 1:** Updated [`features/campus/systems/AppNavigationStore.js`](file:///c:/Users/VANITA/Desktop/Quasar/features/campus/systems/AppNavigationStore.js) (`startLabel`, `startFloorId`, and `sessionStorage` sync), [`components/app/TouchpointResolveView.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/app/TouchpointResolveView.jsx), [`features/campus/services/voiceAgentEngine.js`](file:///c:/Users/VANITA/Desktop/Quasar/features/campus/services/voiceAgentEngine.js), and [`components/app/GuidedNavigateView.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/app/GuidedNavigateView.jsx) so scanning `tp-floor-1-lift` displays `"Start: First Floor · Main Lift Lobby"` + `"Verified"` cleanly on `/navigate`, Step 1 uses the human-readable title, and clicking `End` clears active route + `?to=` param while keeping verified start context.
- [x] **Fix 4 — `/plans` Mobile Fixes:** Rotated `public/plans/aligned/floor-6.jpg` 180° (`SIXTH FLOOR PLAN` now upright), expanded `Traced SVG` bounds in `scripts/generate_campus_data.py` (`viewBox="-48 -23 102 47"`) and regenerated all 7 SVGs, added zoom/reset support across `traced` and `pdf` modes, switched wheel zoom in `CampusPlansView.jsx` and `LiveMapView.jsx` to `{ passive: false }` listeners, positioned the Legend away from `+`/`-` zoom buttons (`left-3 right-14 top-12`), and sized the plan board so `"Set as Start"` and `"Navigate Here"` fit cleanly above the bottom nav bar on `390×844` without scrolling.
- [x] **Fix 5 — `/campus` Mobile Header Overlap:** Updated [`app/campus/page.js`](file:///c:/Users/VANITA/Desktop/Quasar/app/campus/page.js) and [`components/interface/GameHUD.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/interface/GameHUD.jsx) to move the `← App` return link inside the top-left HUD card with clean truncation and stack the action bar below search on mobile (`top-[118px]`), eliminating all HUD overlaps at `390×844`.
- [x] **Fix 6 — Bottom Nav & `/map` Polish:** Updated [`components/app/MobileAppShell.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/app/MobileAppShell.jsx) with single-line labels (`Home`, `Guide`, `Map`, `Plans`, `More`) and active-only highlight, updated [`components/app/HomeView.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/app/HomeView.jsx) (`type="text"` search box), and updated [`components/app/LiveMapView.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/app/LiveMapView.jsx) to filter floor-specific POIs (`floorId`), offset destination pins cleanly, and hide indoor map controls over the Outdoor fallback card.
- [x] **Fix 7 — Real Scannable QR Matrix & Citizen-Friendly Language:** Added standard ISO/IEC 18004 Byte-mode QR generator [`features/campus/utils/qrMatrix.js`](file:///c:/Users/VANITA/Desktop/Quasar/features/campus/utils/qrMatrix.js) used by [`components/app/AdminQRView.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/app/AdminQRView.jsx) and [`components/interface/QRModal.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/interface/QRModal.jsx), added missing `aria-label`s, and removed developer/env-var/password jargon across `/navigate`, `/map`, `/plans`, `/scan`, `/more`, and `/admin`.

---

## 3. Final Verification Summary

| Check | Result | Notes |
| --- | --- | --- |
| `node node_modules/eslint/bin/eslint.js app components features/campus/services features/campus/systems features/campus/utils lib` | Pass (0 errors) | 1 pre-existing `<img>` warning in `components/interface/PlanViewerModal.jsx:74`. |
| `node node_modules/next/dist/bin/next typegen` | Pass | `Types generated successfully`. |
| `python scripts/generate_campus_data.py` | Pass | Regenerated `111` locations, `251` nodes, `268` edges, and `7` SVG floor plans with padded bounds. |
| `node` QR check (`features/campus/utils/qrMatrix.js`) | Pass | Verified `25×25` and `33×33` standard Byte-mode QR matrices with dark module `[size - 8][8] === true`. |
| Live mobile browser QA (`390×844` on `http://localhost:3000`) | Pass (**0 console errors**) | Re-verified `/`, `/scan/tp-floor-1-lift`, `/navigate?to=room-203` (full `Start: First Floor · Main Lift Lobby`, Uber-style `Live Route Map` floor progression, `Next Step`, `Use the lift`, `End`), `/map`, `/plans` (upright `floor-6.jpg`, Legend spacing, unoccluded CTA buttons without scrolling, 0 passive wheel errors), `/admin`, and `/campus`. |
