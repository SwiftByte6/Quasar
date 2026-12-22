# Requirements From User — VPPCOE&VA 3D Campus Navigator

Building: **Vasantdada Patil Pratishthan's College of Engineering & Visual Arts**  
Plot: C.T.S. No. 126/1, Village Chembur, Eastern Express Highway, Padmabhushan Vasantdada Patil Marg, Sion, Mumbai – 400022.

This file lists only what is genuinely available, what is missing and materially affects accuracy, and what the agent handles independently.

---

## A. Already Available

| File | Location | What It Establishes |
| --- | --- | --- |
| `AICTE Architect Plan.pdf` (13 pages, signed by Ar. P. M. Gajeralwar, CA/78/4824, 31/01/2024) | `public/AICTE Architect Plan.pdf` | Official Architect Certificate, room-by-room area statement (pages 1–6), and all **7 floor plans**: Ground (p.7), 1st (p.8), 2nd (p.9), 3rd (p.10), 4th (p.11), 5th (p.12), and 6th (p.13). Shows both **A-Wing** and **B-Wing**, the angled connecting wing, Open-To-Sky courtyard, **3 main staircases**, **1 external proposed MS staircase** (A-Wing far end), and **2 lifts**. Page 13 includes exact metric room dimensions used for scale calibration (`~36.1 px/m`). |
| Exterior Photo 1 (angled wide shot) | `public/vasantdada-patil-pratishthans-college-of-engineering-visual-arts-mumbai-214531.webp` | Front facade materials (warm cream/beige plaster), vertical concrete mullions, horizontal ribbon windows with dark frames/louvers, protruding vertical stair/service core with ventilation grille blocks, blue main entrance canopy, parked vehicles, adjacent under-construction building, lawn edge, and overhead power lines. |
| Exterior Photo 2 (wide lawn panoramic) | `public/919bb1_30bd33b88b4240f4b44c881a67d4dc52~mv2.webp` | Full front elevation of both angled wings, red facade signage (*"VASANTDADA PATIL PRATISHTHAN'S COLLEGE OF ENGINEERING"*), colorful striped low garden curb along the green lawn, row of trimmed bushes/palms in front of the entrance. |
| Campus Video (`IMG_4292.MOV`, 154.75 MB) | `public/IMG_4292.MOV` | QuickTime video supplied in `public/`. **Note:** `ffmpeg`/`ffprobe` and `cv2`/`av` are not installed on this machine, so automated frame extraction from `.MOV` has not yet been performed. |

---

## B. Missing But Important

| # | Item Needed | Priority | Why It Is Needed | Affected Model Part | Acceptable Alternative |
| --- | --- | --- | --- | --- | --- |
| 1 | **Floor-to-floor height (or total building height)** | Important | The PDF gives plan dimensions and room areas in sq.m, but no vertical section or elevation drawing showing slab-to-slab height. | All 7 floor elevations (`y`), stair riser heights, facade proportions. | Currently calibrated at **3.6 m per floor** (provisional typical Mumbai institutional height, `25.2 m` roof height). |
| 2 | **Rear & side exterior photos/video** | Optional | Supplied photos cover the front lawn facade only. Rear facades (generator yard, north toilets, back windows) and side ends are inferred from the floor plans. | Rear facade window placement, rooftop water tanks/solar/HVAC, pump room exterior. | Extrude rear windows & doors directly from `W`/`D` markers on the architectural PDF plans. |
| 3 | **Interior corridor walkthrough video (or key corridor photos)** | Important (for M3 polish) | Needed to match exact corridor floor tiles, wall paint colors, ceiling light spacing, wooden/metal door styles, and stair railing design. (Also helpful as compressed `.mp4` or key `.jpg` frames since `IMG_4292.MOV` could not be decoded locally without `ffmpeg`.) | Corridor materials, doors, stair handrails, interior lighting realism. | Use clean stylized architectural plaster/tile/metal materials consistent with typical Mumbai concrete campus buildings. |
| 4 | **Confirmation of `IMG_4292.MOV` coverage & key frames** | Optional | `IMG_4292.MOV` (154 MB) is a local QuickTime `.MOV` and `ffmpeg` is not installed here. Installing `ffmpeg` (or providing a few `.jpg` screenshots / smaller `.mp4`) lets the agent extract reference frames cleanly. | Exterior/interior material verification and entrance details. | Keep building from the PDF plans and the two supplied `.webp` photos; extract frames as soon as `ffmpeg` or `.jpg` stills are provided. |
| 5 | **Confirmation of Ground + 6th vs "Ground + 5"** | Low (Clarification) | Page 1 says *"Ground + 6th floors"*, and page 13 is the full **Sixth Floor Plan**, while Page 2's table heading says *"Ground + 5 Upper Floors"*. | Final floor count metadata & official certificate display. | Currently modeling **all 7 floors** (`ground` through `floor-6`) because all 7 plan sheets are present and signed. |
| 6 | **Lift operational status & exact entrance side** | Optional | Two lifts are drawn between the A-Wing junction and the Open-To-Sky courtyard on every floor. Confirmation is needed on whether both are active for student/accessibility routing and which exact side their lobby doors open on. | Accessible navigation routing (`lifts` edges in `navigation-graph.json`). | Currently modeled as **2 lift shafts verified from PDF** opening onto the central lift lobby / passage. |
| 7 | **Main entrance(s), gate names & emergency exits** | Optional | To verify exact starting points for student navigation (e.g., Main Lawn Porch, Workshop Gate, Canteen Gate) and the status of the A-Wing far-end MS staircase. | Default route origin nodes and `RoomEntrance` labels. | Default start set to **Main Entrance (A-Wing Porch / Reception 016)** with secondary exit near **B-Wing Workshop / Ramp**. |
| 8 | **Updated current room names / department signage** | Optional | The AICTE PDF lists statutory room types (*"Classroom"*, *"Laboratory"*, *"Office"*). Real campus names (e.g., *"AI/DS Lab"*, *"Computer Engg HOD"*, *"Exam Cell"*) make search much more useful for students. | Search panel, room info panels, future chatbot lookup API. | Populated directly from the official AICTE PDF room numbers, types, and sq.m areas; easy to edit in `features/campus/data/locations.json`. |
| 9 | **Original CAD / DWG / DXF files (if available)** | Optional | Would provide sub-centimetre vector wall thicknesses instead of raster-traced PDF scans. | Wall/column micro-precision. | Not required — raster plans are high-resolution (`~2500×3500 px`) and calibrated to `~36.1 px/m`. |

---

## C. Can Be Done Without the User

The agent is performing all of the following independently right now:
- Extracting and upright-aligning all **13 pages** of `public/AICTE Architect Plan.pdf`.
- Calibrating the **common metre-scale coordinate system** (`1 unit = 1 metre`, Y-up) from the 6th floor metric annotations.
- Generating clean **traced SVG floor plans** (`public/plans/traced/ground.svg` … `floor-6.svg`) covering B-Wing, angled Middle Wing, A-Wing, Open-To-Sky courtyard, staircases, lifts, and corridors.
- Constructing the **modular 3D building** in React Three Fiber / Three.js:
  - Exterior shell with video-informed warm cream facade, vertical concrete mullions, horizontal ribbon windows, dark louver frames, protruding staircase/ventilation grille core, red college signage fascia, and blue main entrance canopy.
  - All 7 aligned floor slabs (`ground` through `floor-6`) with corridors, staircases, lift shafts, room blocks (no classroom/lab interiors per brief), and clickable entrance doors.
  - Campus courtyard lawn, colorful striped curb border, walkways, trees/shrubs, and parked vehicle markers.
- Building the **independent corridor waypoint navigation graph** with Dijkstra shortest-path routing across all 7 floors, multi-floor stair/lift transitions, search, and step-by-step floor-change directions.
- Exposing clean **chatbot-ready service APIs** (`searchLocations`, `getLocationById`, `getRoomDetails`, `getFloor`, `getNavigationRoute`, `focusLocation`, `setActiveFloor`).
- Setting up the **interactive Next.js campus app** with isometric orbit camera, floor isolation, exploded/cutaway mode, room search, clickable entrance markers, location panel, route overlay, and camera reset.
