# VPPCOE&VA Smart Campus Navigator — Light-Mode Launch Video Script

> **Strict Visual Rule:** **100% Light Mode only.** Do **not** use dark-mode backgrounds, black flashes, or dark phone/laptop UI frames anywhere in the edit. Every scene uses crisp off-white / ice-white surfaces with restrained institutional blue accents.

---

## 1. Visual & Motion Design System (Light Mode)

| Element | Specification |
| :--- | :--- |
| **Primary Background** | `#F8FAFC` (warm ice-white) / `#F5F7FF` (soft cool white) |
| **Card / Device Surface** | `#FFFFFF` with subtle `#E2E8F0` border and soft blue-tinted shadow (`rgba(37, 99, 235, 0.08)`) |
| **Ambient Light Wash** | Soft radial sky-blue gradient `#DBEAFE` (`30–40%` opacity), slow drift |
| **Primary Ink** | `#0F172A` (deep charcoal slate) |
| **Primary Brand Accent** | `#2563EB` (institutional blue — hero words, route path, active pills, logo mark) |
| **Secondary Accent** | `#38BDF8` (sky blue — subtle word gradation, motion trails, secondary states) |
| **Typography** | Clean geometric sans (`Inter`, `Geist`, or `Plus Jakarta Sans`), tight tracking (`-0.03em`) for hero words |
| **Easing Curve** | `cubic-bezier(0.22, 1, 0.36, 1)` (fast launch, silky settle) |
| **Directional Blur** | Horizontal motion blur `14px → 0px` over `0.18s` on kinetic word swaps |
| **Frame Rate / Format** | `60 fps`, `1920×1080` (16:9 hero) + `1080×1920` (9:16 mobile reel cut) |

---

## 2. Motion References Analyzed (via `/watch`)

| Reference Video | Duration | Light-Mode Patterns Adopted | Dark Elements Excluded / Converted |
| :--- | :--- | :--- | :--- |
| **LangEase** (`youtu.be/SgmuplXU2iY`, Zelios) | `00:33` | **100% Light Mode benchmark:** two-tone inline word emphasis, horizontal blur word swaps, object-splits-text drop, radial quad-phone framing, white whip-pan flash, tabular progress counter → checkmark burst, 1-to-4 card fan-out, 3D Y-axis flip, macro CTA pill morph → sparkle trail → 3-word closer | None — already pure Light Mode |
| **Lovio** (`youtu.be/pZv7me6dFns`, Zelios) | `00:53` | Portal iris mask reveal, frosted pill stretch (`circle → icon → pill`), oversized glass sheet slide-up with typewriter cursor, logo mark split left to reveal wordmark, macro toolbar pan, crisp white card state click | Dark opening (`00:00`), dark word backdrop (`00:06–00:10`), dark editor (`00:18–00:20`), dark outro (`00:49`) — all converted to `#F8FAFC` / `#FFFFFF` |
| **Dropbox 3D** (`youtu.be/Kp-thgI_elo`, Paniv) | `00:16` | Rapid staccato single-word cuts (`0.4–0.8s`), 3D glass icon pop around stacked words, icon-word side swap with kinetic skew, airy white-and-sky-blue end card | Deep violet-blue intro (`00:00–00:04`) & dark laptop/iPhone UI (`00:10–00:13`) — converted to Light Mode |

---

## 3. Phase 1 — Opening 13 Seconds (10 Parts)

### Words-Only Script (General Intro — No Room/Floor Counts)
> **Lost?** · **Again?** · **Big campus.** · **Clear path.** · **Find anywhere fast.** · **Just ask.** · **Voice. Map. Plans.** · **Scan. Walk. Arrive.** · **One campus. Connected.** · **VPPCOE&VA Smart Campus Navigator.**

### Exact 10-Part Breakdown (`00:00.0 – 00:13.0`)

| Part | Time | Duration | On-Screen Words | Color Split | Cut / Word Animation | Reference |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | `00:00.0–00:00.8` | `0.8s` | **`Lost?`** | `#2563EB` Blue on `#F8FAFC` | Scale `0.92 → 1.0`, crisp snap on beat 1 with generous whitespace. | `Dropbox` `00:00` |
| **2** | `00:00.8–00:01.6` | `0.8s` | **`Again?`** | `#0F172A` Slate on `#F8FAFC` | Hard beat-cut replace; upward nudge (`+18px → 0`), fast ease-out. | `Dropbox` `00:01` |
| **3** | `00:01.6–00:02.6` | `1.0s` | **`Big campus.`** | **`Big`** `#2563EB` · **`campus.`** `#0F172A` | Horizontal directional blur wipe in from right; clean settle. | `LangEase` `00:02` |
| **4** | `00:02.6–00:03.6` | `1.0s` | **`Clear path.`** | **`Clear`** `#0F172A` · **`path.`** `#2563EB` | Previous line lifts subtly as **`Clear path.`** snaps beneath with a short blue underline drawing left-to-right. | `LangEase` `00:02` + `Dropbox` `00:03` |
| **5** | `00:03.6–00:04.8` | `1.2s` | **`Find`** `[anywhere]` **`fast.`** | **`Find`** `#0F172A` · **white pill** (`#2563EB` border) · **`fast.`** `#38BDF8` | **Object-splits-text:** floating light-mode location pill drops into center, pushing **`Find`** left and **`fast.`** right. | `LangEase` `00:04` |
| **6** | `00:04.8–00:06.2` | `1.4s` | **`Just ask.`** *(in card: `Where do I go?\|`)* | `#0F172A` headline; white frosted sheet with `#2563EB` mic icon | White frosted input card slides up from bottom; mic circle stretches into a pill; typewriter cursor types quickly. | `Lovio` `00:02–00:05` |
| **7** | `00:06.2–00:07.6` | `1.4s` | **`Voice.`** **`Map.`** **`Plans.`** | **`Voice.`** `#2563EB` · **`Map.`** `#38BDF8` · **`Plans.`** `#0F172A` | Three crisp left-to-right word pops (`0.4s` apart) with horizontal blur-to-sharp reveal. | `LangEase` `00:30–00:32` |
| **8** | `00:07.6–00:09.2` | `1.6s` | **`Scan.`** **`Walk.`** **`Arrive.`** | `#0F172A` ink + `#2563EB` animated path underneath | White whip-flash cut in; minimal blue path draws cleanly across three nodes (QR pin → turn → checkmark). | `LangEase` `00:12` |
| **9** | `00:09.2–00:11.0` | `1.8s` | **`One campus.`** / **`Connected.`** | **`One campus.`** `#0F172A` · **`Connected.`** `#2563EB` | **Quad-phone light framing:** 4 angled light-mode app screens ease into the corners, framing the white center stage. | `LangEase` `00:08–00:11` |
| **10** | `00:11.0–00:13.0` | `2.0s` | **`VPPCOE&VA`** / **`Smart Campus Navigator`** | `#2563EB` emblem + `#0F172A` wordmark on soft sky wash | Phones glide gently out; blue mark snaps center, slides left to reveal **`Smart Campus Navigator`**. Hold `0.8s`. | `Lovio` `00:09` + `LangEase` `00:33` |

---

## 4. Phase 2 — Voice Guide: Ask & Go (`00:13.0 – 00:25.0`, Parts 11–18)

> **Goal:** Show how natural it feels to open the app, speak where you want to go, and receive one calm, clear instruction at a time. **No room numbers or floor counts required.**

| Part | Time | Duration | On-Screen Words | Voiceover | Color Split | Cut / Word & UI Animation | Reference |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **11** | `00:13.0–00:14.2` | `1.2s` | **`Just speak.`** | *"Need to find somewhere?"* | **`Just`** `#0F172A` · **`speak.`** `#2563EB` | Clean white card lifts from center beneath the settled logo, wiping the logo gently upward. | `LangEase` `00:04` |
| **12** | `00:14.2–00:15.8` | `1.6s` | *(UI button: `Talk to Campus Guide`)* | *"Just tell the guide."* | White sheet + `#2563EB` primary mic button | Macro zoom onto the light-mode **Home** search card. Clean pointer cursor hovers, button scales `1.0 → 0.96 → 1.02`, subtle blue ring ripples out. | `LangEase` `00:26–00:27` |
| **13** | `00:15.8–00:17.2` | `1.4s` | **`Listening…`** | — *(soft chime)* | `#2563EB` mic orb + `#38BDF8` soft wave | Button morphs smoothly (`shared element expand`) into the active **Voice Guide** screen. Soft light-blue audio waveform breathes rhythmically on `#FFFFFF`. | `Lovio` `00:02–00:04` |
| **14** | `00:17.2–00:19.0` | `1.8s` | *`"Take me to the library."`* | — *(subtle spoken cue or text caption)* | `#0F172A` quote inside light `#F8FAFC` pill | Crisp typewriter word-by-word reveal inside a rounded frosted speech bubble centered above the waveform. | `Lovio` `00:05` |
| **15** | `00:19.0–00:20.4` | `1.4s` | **`Got it.`** | *"It finds the place immediately."* | **`Got it.`** `#2563EB` | Bubble clears with a soft upward blur; subtle sky-blue progress pulse sweeps left-to-right across the top of the card (`0.5s`). | `LangEase` `00:13` |
| **16** | `00:20.4–00:22.2` | `1.8s` | **`Walk straight ahead.`** | *"And guides you one step at a time."* | White instruction card · `#0F172A` headline · `#2563EB` arrow icon | Step card slides cleanly up with spring settle; crisp right/straight chevron pulses once. Only **one** instruction on screen—no wall of text. | `LangEase` `00:17` |
| **17** | `00:22.2–00:23.6` | `1.4s` | **`Turn right ahead.`** | — *(voice cadence pause)* | `#0F172A` text · `#38BDF8` directional badge | Previous step blurs up (`-14px`, opacity `0`) as the next step snaps cleanly into place (`+14px → 0`). | `LangEase` `00:02` |
| **18** | `00:23.6–00:25.0` | `1.4s` | **`Calm. Clear. Guided.`** | *"Never overwhelming."* | **`Calm.`** `#0F172A` · **`Clear.`** `#38BDF8` · **`Guided.`** `#2563EB` | Voice screen scales down cleanly inside a soft-shadowed light phone frame as the 3 words pop sequentially beside it. | `LangEase` `00:30–00:32` |

---

## 5. Phase 3 — Live 2D Map & Accessible Routing (`00:25.0 – 00:37.0`, Parts 19–26)

> **Goal:** Prove that the voice guide connects to a real, interactive, Google-Maps-style indoor campus map with fastest and step-free accessible routing.

| Part | Time | Duration | On-Screen Words | Voiceover | Color Split | Cut / Word & UI Animation | Reference |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **19** | `00:25.0–00:26.2` | `1.2s` | **`See every turn.`** | *"Follow your route live."* | **`See`** `#0F172A` · **`every turn.`** `#2563EB` | White whip-pan flash cuts cleanly into a full-frame light-mode **2D Live Map** canvas. | `LangEase` `00:12` |
| **20** | `00:26.2–00:28.0` | `1.8s` | *(Map pin labels only — clean & minimal)* | — | `#FFFFFF` map surface · `#2563EB` route stroke | Crisp blue route line draws itself smoothly (`trim path 0% → 100%`) along corridors from entrance pin to destination pin—never crossing walls. | `LangEase` `00:13` |
| **21** | `00:28.0–00:29.5` | `1.5s` | **`Shortest path.`** | *"Take the fastest path…"* | White pill active · `#0F172A` text · `#2563EB` dot | Camera glides smoothly along the moving blue position dot as the map slightly tilts (`rotateX: 12°`) for subtle depth. | `Lovio` `00:31` |
| **22** | `00:29.5–00:31.2` | `1.7s` | *(Toggle switches: `Fastest` → `Lift-Only`)* | *"…or switch to a step-free route."* | Active pill morphs to `#2563EB` with white icon | Macro zoom onto the **Accessible / Lift-Only** toggle chip. Cursor taps chip; pill slides smoothly right with elastic spring easing. | `Lovio` `00:39` |
| **23** | `00:31.2–00:33.0` | `1.8s` | **`Step-free routing.`** | *"Built for every visitor."* | **`Step-free`** `#2563EB` · **`routing.`** `#0F172A` | Route stroke smoothly re-routes via the **lift** icon marker; subtle sky-blue pulse highlights the lift transition badge. | `LangEase` `00:18` |
| **24** | `00:33.0–00:34.6` | `1.6s` | **`Change anytime.`** | *"Switch destinations mid-walk."* | `#0F172A` headline + light bottom sheet | Bottom route card peeks up smoothly; new destination tap recalculates path cleanly without jarring cuts. | `Lovio` `00:05` |
| **25** | `00:34.6–00:35.8` | `1.2s` | **`100% in sync.`** | — | Tabular `#2563EB` **`100%`** · `#0F172A` **`in sync.`** | Quick tabular pulse/count-up next to a compact side-by-side **Progress Bar** reaching full width. | `LangEase` `00:14–00:15` |
| **26** | `00:35.8–00:37.0` | `1.2s` | **`Arrived.`** | *"Right to the door."* | `#2563EB` checkmark circle + light `#DBEAFE` burst | Progress pill morphs into a crisp circular light-glass checkmark badge with subtle blue-and-sky confetti flecks. | `LangEase` `00:16` |

---

## 6. Phase 4 — QR Touchpoints, Plans & 3D Campus (`00:37.0 – 00:49.0`, Parts 27–34)

> **Goal:** Connect the physical campus (QR signage & floor stands) directly to the digital architectural plans and 3D campus model.

| Part | Time | Duration | On-Screen Words | Voiceover | Color Split | Cut / Word & UI Animation | Reference |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **27** | `00:37.0–00:38.5` | `1.5s` | **`Unsure where you are?`** | *"Not sure where you're starting?"* | `#0F172A` slate on `#F8FAFC` | Smooth horizontal slide clears the checkmark into a crisp daylight photograph / mockup of a **VPPCOE&VA QR Wayfinding Sign**. | `Lovio` `00:11` |
| **28** | `00:38.5–00:40.2` | `1.7s` | **`Scan to anchor.`** | *"Scan any campus QR sign."* | **`Scan`** `#2563EB` · **`to anchor.`** `#0F172A` | Mobile scan frame glides in, locks gently onto the QR code square (`corner brackets snap inward`), light blue scan bar sweeps once. | `Dropbox` `00:09–00:11` |
| **29** | `00:40.2–00:41.5` | `1.3s` | **`Starting point set.`** | *"Your route begins right where you stand."* | White banner · `#2563EB` pin check | Zoom straight through the QR frame into a crisp light-mode **Location Confirmed** toast sliding down cleanly from top edge. | `Dropbox` `00:12–00:13` *(converted to Light Mode)* |
| **30** | `00:41.5–00:43.2` | `1.7s` | **`Every plan. Clear.`** | *"Explore crisp architectural plans…"* | **`Every plan.`** `#0F172A` · **`Clear.`** `#2563EB` | Angled light-mode tablet/desktop window glides in showing **Campus Plans**; gentle pan & zoom across clean linework and room labels. | `LangEase` `00:19` |
| **31** | `00:43.2–00:44.8` | `1.6s` | **`Tap. Inspect. Go.`** | — | Three crisp chips lighting left-to-right | Cursor clicks a wing/plan card → **1-to-4 fan-out** briefly shows connected plan cards floating evenly over `#F5F7FF`. | `LangEase` `00:21–00:22` |
| **32** | `00:44.8–00:46.8` | `2.0s` | **`See it in 3D.`** | *"…or step inside an interactive 3D campus."* | **`See it`** `#0F172A` · **`in 3D.`** `#2563EB` | **3D Y-axis white card flip** rotates the flat 2D plan seamlessly into the bright daylight **3D Campus Digital Twin** orbiting smoothly. | `LangEase` `00:23` |
| **33** | `00:46.8–00:48.0` | `1.2s` | **`Physical meets digital.`** | *"Even down to floor directory stands."* | `#0F172A` ink + `#38BDF8` accent line | Subtle camera push-in toward a **3D Floor Directory & QR Kiosk Stand** inside the campus view, glowing softly with a light blue outline. | `Lovio` `00:31` |
| **34** | `00:48.0–00:49.0` | `1.0s` | **`All connected.`** | *"All powered by one map."* | `#2563EB` bold centered on `#F8FAFC` | Smooth zoom-out clears the 3D viewport into a pure white wash for the final phase transition. | `LangEase` `00:12` |

---

## 7. Phase 5 — Unified Platform, PWA & Outro (`00:49.0 – 01:00.0`, Parts 35–42)

> **Goal:** Elevate the product beyond a single demo—unified campus brand identity, installable mobile PWA, and memorable clean Light-Mode closing lockup.

| Part | Time | Duration | On-Screen Words | Voiceover | Color Split | Cut / Word & UI Animation | Reference |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **35** | `00:49.0–00:50.8` | `1.8s` | **`One identity.`** / **`One wayfinding system.`** | *"Branding, signage, and digital navigation—built as one."* | **`One identity.`** `#0F172A` · **`One wayfinding system.`** `#2563EB` | Soft staggered **light-mode bento grid** (4 crisp white cards: Brand System, Signage Family, Voice Guide, Live Map) slides upward in `0.12s` stagger steps. | `Lovio` `00:20` *(Light Mode)* |
| **36** | `00:50.8–00:52.4` | `1.6s` | **`Install straight to your phone.`** | *"Ready on mobile. No app store wait."* | White phone frame + `#2563EB` badge **`PWA`** | Center bento tile zooms gently to show a bright iPhone home screen with the **Campus Navigator** icon dropping cleanly into place. | `Lovio` `00:11` |
| **37** | `00:52.4–00:53.8` | `1.4s` | **`Built to grow.`** | *"Designed for one campus—or many."* | **`Built`** `#0F172A` · **`to grow.`** `#2563EB` | Clean zoom-out shows soft echoing light cards fanning horizontally behind the main phone, hinting at multi-campus scalability. | `LangEase` `00:17–00:18` |
| **38** | `00:53.8–00:55.0` | `1.2s` | *(Pill button: `Open Navigator`)* | — | Crisp charcoal pill → morphs to `#2563EB` gradient | Macro zoom onto a single clean **`Open Navigator`** pill button. Pointer cursor clicks; button flashes softly blue and contracts. | `LangEase` `00:26–00:27` |
| **39** | `00:55.0–00:56.0` | `1.0s` | *(Sparkle / Pin Icon Trail)* | — *(rising soft synth note)* | `#2563EB` → `#38BDF8` 4-point pin/star mark | Contracted button turns into a minimal blue pin/sparkle icon that arcs upward right-to-left leaving a soft sky-blue ribbon trail. | `LangEase` `00:28–00:29` |
| **40** | `00:56.0–00:57.6` | `1.6s` | **`Ask.`** **`Follow.`** **`Arrive.`** ✦ | *"Every corner of campus, clear from the very first step."* | **`Ask.`** `#2563EB` · **`Follow.`** `#38BDF8` · **`Arrive.`** `#0F172A` | Icon lands cleanly at the end of the 3-word rhythm; each word fades/slides up `0.3s` apart. | `LangEase` `00:30–00:32` |
| **41** | `00:57.6–00:58.8` | `1.2s` | **`VPPCOE&VA`** / **`Smart Campus Navigator`** | *"Smart Campus Navigator."* | Blue brand emblem `#2563EB` + bold `#0F172A` wordmark | Words clear subtly with horizontal blur as the blue logo mark snaps center, shifts left, and reveals the full product title. | `Lovio` `00:09` + `LangEase` `00:33` |
| **42** | `00:58.8–01:00.0` | `1.2s` | **`VPPCOE&VA Smart Campus Navigator`** *(subtle subline: `One Campus. Clear Direction.`)* | — *(warm chime fades out)* | `#F8FAFC` + gentle `#DBEAFE` glow | Clean still hold (`1.2s`) with micro `1.0 → 1.015` ambient scale drift. Ends softly on bright white. | `Dropbox` `00:14–00:15` |

---

## 8. Complete Voiceover Read-Through (60 Seconds)

> *"Every big campus needs a clearer way through. Just ask. Get a route. Move with confidence. Meet the Smart Campus Navigator for VPPCOE&VA.*
>
> *Need to find somewhere? Just tell the guide. It finds the place immediately and guides you one step at a time—never overwhelming.*
>
> *Follow your route live. Take the fastest path, or switch to a step-free route built for every visitor. Switch destinations mid-walk, right to the door.*
>
> *Not sure where you're starting? Scan any campus QR sign—your route begins right where you stand. Explore crisp architectural plans, or step inside an interactive 3D campus, even down to floor directory stands—all powered by one map.*
>
> *Branding, signage, and digital navigation, built as one. Ready on mobile—no app store wait. Designed for one campus, or many.*
>
> *Every corner of campus, clear from the very first step. Smart Campus Navigator."*

---

## 9. Screen Recording Checklist (All in Light Mode)

1. **Home Screen** — Light theme, clean destination bar, **`Talk to Campus Guide`** button tap.
2. **Voice Guide** — Active listening/speaking UI state with single concise step instruction visible.
3. **2D Live Map** — Clean route line drawing from entrance to destination, plus **Accessible / Lift-Only** toggle switch.
4. **QR Touchpoint** — Resolved starting-location card + printable signage preview.
5. **Campus Plans** — Clean architectural plan view with crisp pan/zoom.
6. **3D Campus** — Daylight exterior orbit + floor view showing the route & Floor Kiosk QR stand.
7. **Brand System & Signage** (`/brand-system`) — Color-coded department/wayfinding signage family mockup.
8. **Mobile PWA View** — Clean home-screen install preview on a bright light-mode iPhone frame.

---

## 10. Sound Design & Editing Workflow

### Audio Direction
- **Music:** Minimal, uplifting modern tech instrumental (`105–112 BPM`), soft plucked synth + crisp hi-hat pulse. No heavy dubstep drops or dramatic trailer booms.
- **SFX (Subtle & Tactile):**
  - `00:00–00:03.6`: Soft muted glass *tick* on each single-word cut.
  - `00:03.6–00:04.8`: Light airy *pop* as the center pill splits the text.
  - `00:04.8–00:06.2`: Soft tactile *keystroke* ticks for the typewriter cursor.
  - `00:07.6`: Clean silky *whoosh* on the white whip-flash.
  - `00:11.0` & `00:56.0`: Warm two-note harmonic *chime* for the logo reveal.

### Editing Pipeline (After Effects + Premiere Pro)
1. **Master Comp:** `1920×1080`, `60 fps`, **sRGB**, pure `#F8FAFC` solid layer with one subtle blurred `#DBEAFE` shape drifting slowly beneath all scenes.
2. **Kinetic Type Pre-comps:** Build each `0.8–1.4s` phrase as a separate pre-comp with `Position`, `Scale`, and `Directional Blur` (90° horizontal) eased at `80%` influence (`cubic-bezier(0.22, 1, 0.36, 1)`).
3. **Device Frames:** Use clean matte-silver/white phone & tablet frames with soft blue-tinted outer shadows (`opacity: 10–14%`, `blur: 48px`).
4. **Screen Captures:** Record app demos at `2×` Retina resolution in a fresh **Light Mode** browser window (`120%` UI zoom for mobile legibility).
5. **Final Export:** `H.264`, high bitrate (`18–25 Mbps` for 1080p60) so crisp white gradients and thin blue borders don't band.
