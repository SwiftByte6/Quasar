# VPPCOE&VA Smart Campus Navigator — Complete Feature & User Guide

**Institute:** Vasantdada Patil Pratishthan's College of Engineering & Visual Arts (VPPCOE&VA)  
**Location:** C.T.S. No. 126/1, Eastern Express Highway, Padmabhushan Vasantdada Patil Marg, Sion, Mumbai – 400022  
**Campus Backbone:** `8,934.49 sq.m` certified footprint · `7` Floors (`Ground` + Floors `1–6`) · `A-Wing`, `Connecting Wing`, `B-Wing` · `111` Verified Campus Locations (`110` physical rooms + Main Entrance) · `251` Corridor Waypoints · `268` Graph Edges · `4` Staircase Cores · `1` Central 2-Lift Core

---

## 1. What Users Can Currently Do With This Application

### A. First-Time Visitors, Parents & Freshers
1. **Launch From the Animated Starter Page (`/`):** View the *"A Campus That Speaks"* welcome splash and tap **"Enter Campus Navigator"**, or jump directly into **Scan Campus QR** (`/scan`) or **Explore 3D Twin** (`/campus`).
2. **Search or Speak Any Destination (`/` & `/navigate`):**
   - Type any room number (`113`, `203`, `216`, `609`), facility (`Library`, `Canteen`, `Admission`, `Principal`, `Workshop`, `Placement`, `Exam`), or tap the microphone button (**Talk to Campus Guide**).
   - Use natural requests such as *"Take me to Lab 203"*, *"Where is the library?"*, *"Use the lift"*, *"Where am I?"*, *"How far is it?"*, or *"Repeat that"*.
3. **Follow a Live Uber-Style 2D Route Map (`/navigate`):**
   - View the live corridor-following path across floors with green start marker, Azure `"You"` step marker, directional chevrons, lift/stair floor transition badges, multi-floor tabs, drag-pan/zoom, and step controls (`Prev`, `Repeat`, `Next Step`).
   - Switch instantly between shortest path and **Step-Free (`Lift Only`)** routing.
4. **Scan Physical Campus QR Plaques (`/scan` & `/scan/[touchpointId]`):**
   - Scan any campus plaque via camera (`BarcodeDetector` where supported) or enter a plaque ID manually (`tp-main-entrance`, `tp-floor-1-lift`, etc.) to lock your verified indoor starting point and launch voice/2D guidance from that spot.
5. **Explore the Live Campus Map (`/map`):**
   - Switch between the interactive warm-parchment **Indoor Campus Map** (with room pins, category filter chips `All`, `Rooms`, `Labs`, `Arts`, `Library`, `Cafés`, `Outdoor`, and floor pills `G`–`F6`) and the **Outdoor Directions** / Google Maps view with browser GPS detection.

### B. Students & Faculty Exploring Architectural Plans
1. **Inspect All 7 Floors in 3 Viewing Modes (`/plans`):**
   - Toggle **Interactive Vector** (tappable rooms, live route overlay, QR touchpoints), **Traced SVG** (`public/plans/traced/`), and calibrated **AICTE PDF** scans (`public/plans/aligned/`).
   - Zoom (`+` / `-` / wheel), pan, reset, switch to Fullscreen, toggle the Architectural Legend, search rooms across all floors, and tap any room to **Set as Start** or **Navigate Here**.

### C. Everyone Exploring the 3D Campus (`/campus`)
1. **Explore in Orbit, First-Person Walk & Cutaway Modes:**
   - Walk through Ground through Floor 6 corridors (`W/A/S/D`, `Shift` sprint, `Space` / jump or mobile touch joystick), climb physical 3D staircases (`E` / `Q` or walk), ride the **Central 2-Lift Core** via the Elevator Floor Selector modal, isolate single floors, or toggle **Exploded Building Cutaway**.
2. **Use Interactive 3D Mall-Style Floor Directory & QR Stands:**
   - Walk up to (`[E]`) or click the **Floor Directory & QR Wayfinding Stands** stationed in the **Main Entrance Canopy** (Ground) and **Central Lift Lobbies** (all 7 floors) to inspect a live 2D map of that floor (`YOU ARE HERE`), scan its scannable QR code, set the stand as your starting location, or open the floor's architectural plan.
3. **Take the 7-Stop Guided Campus Tour (`/campus?tour=1`):**
   - Cycle through Main Campus Gate Arch, A-Wing Entrance Canopy & Turnstiles, Lawn/Temple/Turf Arena, B-Wing Workshop & Visual Arts Approach, Library `113`, Seminar Hall `216`, and Upper Floor Cutaway.
4. **Use Environment, Assistant, Directory & Accessibility Controls:**
   - Open the HUD Campus Directory, in-scene Campus Assistant, `Minimap` / `2D Map` view, Weather/Time lighting presets (`Daylight`, `Overcast`, `Evening`, `Night`), and Graphics Quality presets (`Low`, `Medium`, `High`).

### D. Campus Designers, Hackathon Judges & Administrators
1. **Inspect & Export the Unified Brand & Signage System (`/brand-system`):**
   - Preview & download SVG files for the **VPPCOE&VA Primary Arch Lockup** (light & dark variants), **6 Department Sub-Logos** (`ENG`, `VA`, `LAB`, `LIB`, `ADM`, `CMP`), and **4 Brand Collaterals** (Faculty Visiting Card, Official Letterhead, Event Welcome Poster, Visitor Pass Lanyard).
   - Preview & download **S1–S8 Physical Signage Templates** (`S1 Gateway Pylon`, `S2 Wing ID`, `S3 Corridor Directional Blade`, `S4 Room Door Plaque` dynamically bound to all `110` physical rooms with ISO QR, `S5 Floor Directory` dynamically bound to all `7` floors, `S6 Parking`, `S7 Emergency & First Aid 610-A`, `S8 Accessible Route`).
   - Review Semantic Palette, Wing Coding (`A` Blue / `Connecting` Teal / `B` Violet), Typography Scale, 12 Pictograms, 8 Directional Arrows, HCD Research/Personas/`How Might We…?`, and the 3-Phase Rollout Strategy.
2. **Manage Printable QR Plaques (`/admin`):**
   - Unlock the passcode-protected QR & Touchpoint Admin console (`ADMIN_PASSCODE`, default `vppcoe-admin`) to enable/disable touchpoints, toggle priority plaques vs. all `111` locations, and print or download SVG signs.

### E. Installing as a Mobile PWA (Android, iOS & Desktop)
* Open the hosted site on Chrome/Edge (Android/Desktop) or **Safari on iPhone** (`Share ⎙ → Add to Home Screen`), or check installation status under **`More` → Install Mobile App (PWA)**.
* Launches in `standalone` app mode with custom icon, launcher shortcuts (`Guide`, `Scan QR`, `Plans`, `3D View`), offline indicator pill, cached 7 traced floor plans, and `/offline` fallback page.

---

## 2. Complete Route & Component Inventory

| Route | Component(s) | Core Capabilities |
| --- | --- | --- |
| `/` | [`HomeView.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/app/HomeView.jsx), [`CampusWelcomeSplash.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/app/CampusWelcomeSplash.jsx) | Animated starter splash, voice/text prompt bar, `"Up next"` featured route card + mini parchment map, curated campus walks, QR & Brand System shortcuts |
| `/navigate` | [`GuidedNavigateView.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/app/GuidedNavigateView.jsx), [`UberRouteMap.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/app/UberRouteMap.jsx) | Conversational voice/text assistant, ElevenLabs TTS/STT + deterministic engine, live interactive 2D floor route map, `Lift Only` routing, step-by-step progression |
| `/map` | [`LiveMapView.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/app/LiveMapView.jsx) | Interactive indoor campus map, category filters, GPS & Google Maps outdoor view, 7-floor switcher, quick-stop bottom sheet |
| `/plans` | [`CampusPlansView.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/app/CampusPlansView.jsx) | Ground–Floor 6 + Campus Overview in Interactive, Traced SVG, and AICTE PDF modes; zoom/pan, legend, room selection & navigation launch |
| `/scan` | [`QRScannerView.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/app/QRScannerView.jsx) | Camera QR scanner (`BarcodeDetector`), manual plaque code lookup, searchable campus touchpoint directory |
| `/scan/[touchpointId]` | [`TouchpointResolveView.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/app/TouchpointResolveView.jsx) | Next.js 16 `<Suspense>` touchpoint resolver verifying start location and linking straight into guided route or floor plan |
| `/campus` | [`CampusViewer.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/CampusViewer.jsx), [`CampusScene.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/scene/CampusScene.jsx), [`FloorKioskStand.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/scene/FloorKioskStand.jsx), [`GameHUD.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/interface/GameHUD.jsx) | Full 3D VPPCOE&VA twin, First-Person walk + stairs/lifts, 3D Mall Floor Directory & QR stands, 7-stop guided tour, exploded cutaway, 2D minimap |
| `/brand-system` | [`BrandSystemView.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/app/BrandSystemView.jsx), [`brandWayfindingSystem.js`](file:///c:/Users/VANITA/Desktop/Quasar/features/campus/data/brandWayfindingSystem.js), [`signageSvg.js`](file:///c:/Users/VANITA/Desktop/Quasar/features/campus/utils/signageSvg.js) | Institutional logo, 6 department sub-logos, 4 collaterals, `S1–S8` SVG signage templates, color/typography/icon systems, HCD rollout strategy |
| `/more` | [`MoreSettingsView.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/app/MoreSettingsView.jsx) | `EN`/`HI`/`MR` language selector, voice profile/speed/volume, accessibility toggles (`Lift Only`, `Larger Text`, `High Contrast`, `Reduced Motion`), PWA install card, Starter screen replay |
| `/admin` | [`AdminQRView.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/app/AdminQRView.jsx) | Passcode-protected touchpoint status manager and printable SVG QR sign generator |
| `/offline` | [`app/offline/page.js`](file:///c:/Users/VANITA/Desktop/Quasar/app/offline/page.js) | Offline PWA fallback view |
| Persistent Shell | [`FloatingBottomNav.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/app/FloatingBottomNav.jsx), [`PwaClientController.jsx`](file:///c:/Users/VANITA/Desktop/Quasar/components/app/PwaClientController.jsx), [`manifest.js`](file:///c:/Users/VANITA/Desktop/Quasar/app/manifest.js), [`sw.js`](file:///c:/Users/VANITA/Desktop/Quasar/public/sw.js) | Sliding-pill bottom capsule navigation, service worker registration, offline pill banner, install prompt tracking |

---

## 3. Server APIs & Routing Engine

* **Single Source of Truth:**
  * [`locations.json`](file:///c:/Users/VANITA/Desktop/Quasar/features/campus/data/locations.json) (`111` entries), [`navigation-graph.json`](file:///c:/Users/VANITA/Desktop/Quasar/features/campus/data/navigation-graph.json) (`251` nodes, `268` edges), [`floors.json`](file:///c:/Users/VANITA/Desktop/Quasar/features/campus/data/floors.json), [`buildings.json`](file:///c:/Users/VANITA/Desktop/Quasar/features/campus/data/buildings.json), [`tourStops.json`](file:///c:/Users/VANITA/Desktop/Quasar/features/campus/data/tourStops.json).
  * [`locationService.js`](file:///c:/Users/VANITA/Desktop/Quasar/features/campus/services/locationService.js), [`navigationService.js`](file:///c:/Users/VANITA/Desktop/Quasar/features/campus/services/navigationService.js) (Dijkstra shortest-path, `accessibleOnly` lift-only pathing, alternative route calculation, turn-by-turn text generation, off-route progress evaluator), [`touchpointService.js`](file:///c:/Users/VANITA/Desktop/Quasar/features/campus/services/touchpointService.js), [`qrMatrix.js`](file:///c:/Users/VANITA/Desktop/Quasar/features/campus/utils/qrMatrix.js) (ISO/IEC 18004 Byte-mode QR generator).
* **API Routes:**
  * `POST /api/campus/agent` — Deterministic campus tool & utterance engine (`voiceAgentEngine.js`).
  * `POST /api/elevenlabs/session` — Reports server-side voice configuration status (no secrets sent to client).
  * `POST /api/elevenlabs/tts` — Server-side ElevenLabs speech synthesis audio stream.
  * `POST /api/elevenlabs/stt` — Server-side ElevenLabs speech-to-text transcription.
  * `GET /api/touchpoints/[id]` — Resolves verified QR touchpoints (`tp-*` / `VPP-*`).
  * `GET|POST /api/admin/qr` — Protected admin touchpoint listing & active/disabled toggling.

---

## 4. Related Project Documentation

* [Research & Define (Personas, Journey Map, HMW)](file:///c:/Users/VANITA/Desktop/Quasar/docs/research-and-define.md)
* [Ideation, Brand System & 10-Point Pitch](file:///c:/Users/VANITA/Desktop/Quasar/docs/ideation-and-brand-system.md)
* [Citizen Mobile Walkthrough Audit (`390×844`)](file:///c:/Users/VANITA/Desktop/Quasar/docs/citizen-walkthrough-audit.md)
* [Source Register (`AICTE Architect Plan.pdf`, Photos & Video)](file:///c:/Users/VANITA/Desktop/Quasar/docs/source-register.md)
* [Coordinate System](file:///c:/Users/VANITA/Desktop/Quasar/docs/coordinate-system.md) · [Model Assumptions](file:///c:/Users/VANITA/Desktop/Quasar/docs/model-assumptions.md) · [Asset Register](file:///c:/Users/VANITA/Desktop/Quasar/docs/asset-register.md) · [Requirements From User](file:///c:/Users/VANITA/Desktop/Quasar/docs/requirements-from-user.md)
