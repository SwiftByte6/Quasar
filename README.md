# VPPCOE&VA Smart Campus Navigator

**Unified Brand Identity, Physical Wayfinding, Mobile PWA & 3D Campus Simulator** for **Vasantdada Patil Pratishthan's College of Engineering & Visual Arts (VPPCOE&VA)**, Sion, Mumbai.

> *One Campus. One Identity. One Wayfinding System — "Designing a Campus That Speaks".*

---

## Key Highlights

- **Verified Campus Backbone:** `8,934.49 sq.m` modeled across **7 floors** (`Ground` + Floors `1–6`), **3 wings** (`A-Wing`, `31° Connecting Wing`, `B-Wing`), **`111` verified locations** (`110` physical rooms + Main Entrance), **`251` corridor nodes**, and **`268` walkable edges**.
- **Mobile-First Guided Voice & Live 2D Route Map (`/navigate`):** Conversational guidance powered by the Campus Navigation Engine + ElevenLabs TTS/STT (`/api/elevenlabs/*`), synced live with an interactive 2D floor route map (`UberRouteMap`), step-by-step progression, and **Step-Free (`Lift Only`)** routing.
- **Live Campus Map (`/map`):** Warm parchment indoor map with category filter chips, circular POI markers, 7-floor switcher, outdoor GPS integration, and Google Maps fallback/embedding.
- **Architectural Floor Plans (`/plans`):** Browse all 7 floors in **Interactive Vector**, **Traced SVG**, and calibrated **AICTE Architect Plan PDF** views with room selection and live route overlays.
- **QR Touchpoint System (`/scan`, `/scan/[touchpointId]`, `/admin`):** Real ISO/IEC 18004 scannable QR anchors for entrances, lift lobbies, and staircases, plus a protected signage admin generator.
- **Interactive 3D Campus Explorer (`/campus`):** Orbit overview, First-Person walk controller with physical staircases & elevators, exploded cutaway mode, 7-stop guided tour, and interactive **3D Mall-Style Floor Directory & QR Stands** (`FloorKioskStand`) on every floor.
- **Unified Brand & Wayfinding System (`/brand-system`):** Primary VPPCOE&VA arch emblem, 6 department sub-logos (`ENG`, `VA`, `LAB`, `LIB`, `ADM`, `CMP`), wing/floor color coding, typography scale, 12 pictograms, 8 directional arrows, 4 brand collaterals, and downloadable **S1–S8 physical signage SVG templates**.
- **Installable Offline-Resilient PWA:** Custom icons, `/manifest.webmanifest` (`standalone` + 4 shortcuts), Service Worker (`public/sw.js`), `/offline` fallback, and iOS/Android home-screen installation.

For the full breakdown of every route, component, and user workflow, see **[docs/features-and-user-guide.md](docs/features-and-user-guide.md)**.

---

## Tech Stack

- **Framework:** Next.js `16.5.3` (App Router, Turbopack, `cacheComponents: true`) & React `19.3.1`
- **3D Engine:** Three.js `0.188.0`, `@react-three/fiber` `9.8.2`, `@react-three/drei` `10.7.9`, GSAP `3.15.1`
- **Styling & Icons:** Tailwind CSS `4.3.3`, `Fraunces` + `Geist` + `Geist Mono`, `lucide-react`

---

## Getting Started

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) (recommended mobile preview viewport: `390×844`).

### Production Build & Lint

```bash
pnpm lint
pnpm build
pnpm start
```

### Optional Environment Variables (`.env.local` / Vercel)

| Variable | Scope | Purpose |
| --- | --- | --- |
| `ELEVENLABS_API_KEY` | Server-only | Enables server-side ElevenLabs TTS audio & STT voice transcription |
| `ADMIN_PASSCODE` | Server-only | Passcode protecting `/admin` QR management (defaults to `vppcoe-admin` if unset) |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Client optional | Embeds live Google Maps outdoor tiles inside `/map` |

---

## Documentation Index

- [**Features & User Guide**](docs/features-and-user-guide.md) — Complete list of implemented features and what users can do on every screen
- [**Research & Define**](docs/research-and-define.md) — Spatial audit, primary/secondary personas, user journey map, `"How Might We…?"` statement
- [**Ideation, Brand System & Pitch**](docs/ideation-and-brand-system.md) — Design system specs, S1–S8 fabrication/material matrix, phased rollout, 10-point pitch outline
- [**Citizen Walkthrough Audit**](docs/citizen-walkthrough-audit.md) — `390×844` mobile QA findings and verification log
- [**Source Register**](docs/source-register.md) · [**Model Assumptions**](docs/model-assumptions.md) · [**Coordinate System**](docs/coordinate-system.md) · [**Asset Register**](docs/asset-register.md)
