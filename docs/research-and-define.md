# Stage 01 & 02 — Campus Research, User Personas, Journey Map & Problem Definition

**Theme:** *"Designing a Campus That Speaks: Building a Stronger Identity Through Branding, Wayfinding & Experience"*  
**Institute:** Vasantdada Patil Pratishthan's College of Engineering & Visual Arts (VPPCOE&VA), C.T.S. 126/1, Eastern Express Highway, Sion, Mumbai – 400022.

> **Evidence Note:** Physical building geometry, floor counts, room inventories (`111` verified rooms), and entrance/facade details below come strictly from `public/AICTE Architect Plan.pdf` (`PDF-P1`–`PDF-P13`), exterior photographs (`PHOTO-1`, `PHOTO-2`), and our mobile usability walkthrough ([citizen-walkthrough-audit.md](file:///c:/Users/VANITA/Desktop/Quasar/docs/citizen-walkthrough-audit.md)). Quantitative campus-wide survey counts are **not** fabricated; stakeholder scenarios and design criteria trace directly to observed architectural bottlenecks.

---

## 01 · RESEARCH — Observed Campus Structure & Navigation Bottlenecks

### A. Verified Spatial & Architectural Findings
1. **Complex Multi-Wing Geometry (`8,934.49 sq.m`, Ground + 6 Upper Floors):**
   - **A-Wing (East, 50 mapped spaces):** Houses Main Entrance Canopy, Security Turnstiles & Reception (`016`), Principal Cabin (`010`), Admission (`012`), Accounts (`014`), Central 2-Lift Core, Library (`113`, `404 sq.m`), Placement (`215`), Seminar Hall (`216`), and Digital Library (`616`).
   - **Connecting Wing (Central 31° Diagonal Spine):** Connects A-Wing and B-Wing across all 7 floors. The 31° bend creates blind corridor sightlines where newcomers lose directional bearings without junction markers.
   - **B-Wing (West, 61 mapped spaces):** Houses Ground Workshop (`001`), accessible entrance ramp (`PHOTO-1`/`PDF-P7`), Visual & Applied Arts Studios & Drawing Halls (`402–403`, `411–412`, `415`, `504–516`), Computer Labs, and Canteen (`006-B`).
2. **Vertical Circulation Asymmetry:**
   - **4 Staircase Cores** (3 interior cores + A-Wing far-end external/proposed MS staircase noted on `PDF-P13`) vs. **1 Central Lift Core (2 Lifts)** located off Reception `016` / Central Open-To-Sky courtyard.
   - First-time visitors entering the front lawn easily spot the blue Main Porch Canopy (`PHOTO-1`), yet once inside the turnstiles must rely on verbal directions to distinguish A-Wing offices from the diagonal Connecting Wing or B-Wing labs.
3. **Visual Identity Disconnect:**
   - The main entrance gate displays multiple complex institutes (*Vasantdada Patil Educational Complex*, *College of Engineering*, *Manohar Phalke Polytechnic*, *Institute of Management Studies* — `CampusLandmarks.jsx` / gate signage), while Engineering and Visual Arts share floors without a unified wing color language, sub-logo family, or matching digital/physical room plaques.
4. **Observed Mobile & Digital Audit Friction:**
   - Logged and resolved in [citizen-walkthrough-audit.md](file:///c:/Users/VANITA/Desktop/Quasar/docs/citizen-walkthrough-audit.md): missing 2D live route map in `/navigate` (fixed via `UberRouteMap.jsx`), non-scannable decorative QR codes (fixed via ISO/IEC 18004 `qrMatrix.js`), and inverted sixth-floor plan sheet `floor-6.jpg` (fixed).

---

## 02 · DEFINE THE PROBLEM

### Core "How Might We…?" Statement
> **"How might we unify VPPCOE&VA's Engineering and Visual Arts identity, architectural circulation across A/B/Connecting Wings, and step-free digital guidance into one recognizable wayfinding ecosystem so first-time visitors, parents, students, and guests navigate independently without relying on verbal directions?"**

---

### Target Audience Personas (Primary & Secondary)

#### Primary Users
| Persona | Context & Profile | Top Navigation Destinations | Core Pain Points | Needs Solved by System |
| --- | --- | --- | --- | --- |
| **Aarav — First-Year Student (Fresher)** | New B.E. student rushing between lectures & practicals across G–F6 | Labs `101–317`, Computer Center `019`, Exam Cell `003`, Canteen `006-B` | Confuses A-Wing vs. B-Wing after the 31° diagonal bend; forgets which floor holds which lab | Wing color coding (`Blue` A / `Teal` Connecting / `Violet` B), QR scan at lift landings, voice + Uber-style 2D route map |
| **Prof. Deshmukh — Faculty Member** | Senior lecturer & department coordinator | Classrooms, HOD cabins (`104`, `204`, `304`, `404`), Staff Rooms (`209–210`), Seminar `216` | Inconsistent stationery, visiting cards, and outdated paper door labels confuse visiting examiners | Cohesive visiting cards, department sub-logo (`ENG`/`VA`/`LAB`), modular replaceable aluminum door plaques |
| **Sunita — Admin & Reception Staff** | Front desk staff stationed at A-Wing Reception `016` | Directing guests to `010`, `012`, `014`, Placement `215`, Exam `003` | Constant interruption answering *"Where is admission / fees / lift / library?"* | Reception QR anchor (`VPP-TP-016`), Floor Directory S5 boards, printable Admin QR signs (`/admin`) |

#### Secondary Users
| Persona | Context & Profile | Top Navigation Destinations | Core Pain Points | Needs Solved by System |
| --- | --- | --- | --- | --- |
| **Mr. Kulkarni — Parent / Guardian** | Accompanying applicant during admission season | Main Gate → Reception `016` → Admission `012` → Accounts `014` | Uncertain parking drop-off and where Engineering vs. Visual Arts offices sit | Gateway Pylon S1 with QR quick-start, Parking sign S6, English/Hindi/Marathi voice guidance |
| **Meera — Prospective Visual Arts Applicant** | Portfolio review & campus tour visitor | B-Wing Ramp, Drawing Halls `402–403`, Studios `411–412`, Craft Center `415` | Hard to recognize Visual Arts presence from main gate; upper-floor studios hidden in B-Wing | Dedicated Visual Arts sub-logo (`VA`) & Violet B-Wing zone coding, `/campus?tour=1` 3D preview |
| **Rohan — Industry Guest / Hackathon Participant / Alumni** | Arriving off Eastern Express Highway for placement drive or Quasar event | Visitor Parking → Seminar Hall `216` / Placement `215` / Turf Arena | Complex entry gate shares multiple institute names; needs fast route from parking to 2nd floor | Outdoor Google Maps link to Sion Gate (`/map`), Event Welcome Poster QR + Visitor Pass lanyard |
| **Kabir — Visitor with Mobility Needs** | Wheelchair user or injured student needing step-free transit | B-Wing Ramp, Central 2-Lift Core, Accessible Toilet on F6 | Stair-only shortcuts trap users mid-route if accessible paths aren't separated | High-contrast S8 Accessible plaques + `accessibleOnly` lift-only Dijkstra routing in `/navigate` & `/campus` |

---

### End-to-End Campus User Journey Map (Visitor Arrival to Classroom/Office)

| Stage | Touchpoint | User Action | Friction / Information Gap (Before) | Integrated System Solution (After) |
| --- | --- | --- | --- | --- |
| **1. Approach** | EEH Highway → Campus Gate | Locates VPPCOE&VA from road & enters gate driveway | Multi-institute arch lacks prominent Engineering+VA hierarchy & QR orientation | **Gateway Pylon S1** + Outdoor `/map` pin directing to Main Gate Porch |
| **2. Parking & Entry** | Driveway Lawn → A-Wing Canopy | Parks vehicle / drops off & walks to turnstiles | Pedestrians cross vehicle path; ramp visibility low | **Parking Sign S6** + clear blue A-Wing canopy (`S2`) + B-Wing Ramp (`S8`) anchor |
| **3. Orientation** | Reception `016` / Gate QR | Scans campus QR or opens `/` Home screen | Asks guard or reception for directions | **Touchpoint QR** (`/scan/tp-main-entrance`) locks verified start & launches **Campus Guide** voice/2D route |
| **4. Corridor & Bend** | A-Wing → 31° Connecting Spine | Walks corridor toward stairs, lifts, or B-Wing | Sightline breaks at diagonal wing turn; no consistent wing colors | **Corridor Blades S3** + Wing color bands (`Blue`→`Teal`→`Violet`) + live `UberRouteMap` chevrons |
| **5. Vertical Move** | Lift Lobby (2 Lifts) / 4 Stairs | Ascends from Ground to Floor 1–6 | Exiting lift without knowing left vs. right corridor destinations | **Floor Directory S5** + lift lobby QR (`/scan/tp-floor-1-lift`) synced automatically across `111` rooms |
| **6. Arrival & Safety** | Target Room Door / Egress | Verifies room (`203`, `113`, `216`, `610-A`) | Mixed fonts/no tactile band or First Aid visibility | **Room Plaque S4** with room code, sub-logo, Braille strip & **ISO Safety S7** exit signage |

---

### Established Design Criteria
1. **Single Authoritative Backbone:** All 8 physical sign types, QR codes, voice guide replies, 2D floor plans, and 3D overlays pull from the exact same `locations.json`, `navigation-graph.json`, and `touchpointService.js` IDs.
2. **Progressive Legibility Hierarchy:** Consistent 4-tier typographic scale + semantic color system (A-Wing Blue / Connecting Teal / B-Wing Violet / Accessible Sky / Safety Red).
3. **Glanceable & Inclusive:** Bilingual English/Marathi gateway cues, English/Hindi/Marathi voice guidance, `Larger Text` & `High Contrast` toggles, and strict `accessibleOnly` lift routing.
4. **Modular & Economical Fabrication:** Replaceable magnetic/slotted room plates and phase-1 vinyl/QR deployment so VPPCOE&VA can roll out progressively without shutting down active corridors.
