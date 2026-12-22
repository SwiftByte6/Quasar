/**
 * Authoritative VPPCOE&VA Unified Brand Identity & Wayfinding System Definitions.
 * Grounded in verified institute data (buildings.json, floors.json, locations.json)
 * while clearly distinguishing proposed visual/signage system standards for progressive rollout.
 */

export const BRAND_IDENTITY = {
  instituteName: "Vasantdada Patil Pratishthan's College of Engineering & Visual Arts",
  shortName: 'VPPCOE&VA',
  tagline: 'One Campus. One Identity. One Wayfinding System.',
  themeTitle: 'A Campus That Speaks',
  address: 'C.T.S. 126/1, Eastern Express Highway, Padmabhushan Vasantdada Patil Marg, Sion, Mumbai – 400022',
  clearspaceRule: 'Maintain minimum clearspace equal to 1× cap-height (x) of the central arch ring on all four sides.',
  minDigitalWidth: '36 px icon / 120 px lockup',
  minPrintWidth: '18 mm emblem / 45 mm full horizontal lockup',
};

export const BRAND_COLORS = [
  {
    id: 'institutional-blue',
    name: 'VPP Institutional Blue',
    hex: '#1d4ed8',
    role: 'Primary Identity, Main Gate, A-Wing Anchor & Active Digital Navigation',
    usage: 'Gateway pylons, primary digital CTAs, A-Wing identification bands, official stationery headers.',
  },
  {
    id: 'charcoal-slate',
    name: 'Drafting Charcoal',
    hex: '#1c232d',
    role: 'High-Contrast Wayfinding Typography & Sign Backgrounds',
    usage: 'Primary text across signage plates, visiting cards, and high-legibility dark directory boards.',
  },
  {
    id: 'warm-plaster',
    name: 'Campus Warm Stone',
    hex: '#f7f7f4',
    role: 'Architectural Surface Base (Matched to Exterior Plaster)',
    usage: 'Mobile app canvas, matte signage faces, stationery stock, and glare-free indoor plaques.',
  },
  {
    id: 'connecting-teal',
    name: 'Connecting Lab Teal',
    hex: '#0f766e',
    role: 'Connecting Wing & Engineering Laboratories',
    usage: 'Connecting Wing directional headers, lab door plates (101–317), and lab corridor zones.',
  },
  {
    id: 'visual-arts-violet',
    name: 'Visual Arts Violet',
    hex: '#6d28d9',
    role: 'B-Wing Studios, Applied Art & Fine Art Division',
    usage: 'B-Wing directional plates, drawing halls (402–403), studios (411–516), and craft zones.',
  },
  {
    id: 'accessible-sky',
    name: 'Step-Free Sky Blue',
    hex: '#0284c7',
    role: 'Elevators, Ramps & Accessible Routing',
    usage: 'Central 2-Lift Core plaques, B-Wing ramp markers, and accessible-only navigation routes.',
  },
  {
    id: 'safety-red',
    name: 'ISO Life Safety Red',
    hex: '#dc2626',
    role: 'Emergency Exits, Fire Safety & First Aid (Room 610-A)',
    usage: 'Emergency stairwell markers, fire equipment signs, and assembly point notices (ISO 7010).',
  },
  {
    id: 'campus-turf',
    name: 'Grounds Turf Green',
    hex: '#15803d',
    role: 'Main Entrance Start Anchor, Sports Turf & Safe Muster',
    usage: 'Start QR anchors, campus lawn/turf zone markers, and green emergency exit pathways.',
  },
];

export const WING_ZONES = [
  {
    wing: 'A',
    name: 'A-Wing (East Anchor)',
    color: '#1d4ed8',
    bgLight: '#eff6ff',
    verifiedScope: 'Main Entrance Canopy, Reception 016, Principal 010, Admission 012, Accounts 014, Library 113, Placement 215, Seminar 216, Central Lift Core (50 rooms mapped)',
    signageBand: 'Royal Blue header stripe + East directional coding',
  },
  {
    wing: 'C',
    name: 'Connecting Wing (31° Diagonal Spine)',
    color: '#0f766e',
    bgLight: '#f0fdfa',
    verifiedScope: 'Diagonal corridor linking A-Wing to B-Wing across Ground–Floor 6, Exam Section 003, Canteen 006-B, Computer & Engineering Labs',
    signageBand: 'Teal chevron connector stripe showing A ↔ B direction',
  },
  {
    wing: 'B',
    name: 'B-Wing (West Wing & Studios)',
    color: '#6d28d9',
    bgLight: '#f5f3ff',
    verifiedScope: 'Workshop 001 + Accessible Ramp, Visual Arts & Applied Art Studios, Drawing Halls, Computer Center & Classrooms (61 rooms mapped)',
    signageBand: 'Studio Violet header stripe + West staircase markers',
  },
];

export const SUB_LOGO_FAMILY = [
  {
    id: 'sub-engineering',
    name: 'Engineering & Core Academics',
    shortCode: 'ENG',
    accent: '#1d4ed8',
    bg: '#eff6ff',
    wingRef: 'A-Wing & Connecting Wing',
    scope: 'Classrooms, Tutorials, Exam Cell (003), and Lecture Halls across Floors G–6',
    shapeType: 'gear-arch',
    rationale: 'Interlocks the VPP portal arch with an 8-tooth precision gear segment representing structured engineering.',
  },
  {
    id: 'sub-visual-arts',
    name: 'Visual & Applied Arts',
    shortCode: 'VA',
    accent: '#6d28d9',
    bg: '#f5f3ff',
    wingRef: 'B-Wing · Floors 4–5',
    scope: 'Drawing Halls (402–403), Studios (411–412), Craft Center (415), Workshops (504–516)',
    shapeType: 'brush-arc',
    rationale: 'Pairs golden-ratio concentric arcs and a drafted diamond nib celebrating Applied & Fine Arts.',
  },
  {
    id: 'sub-computing',
    name: 'Computing & Laboratory Hub',
    shortCode: 'LAB',
    accent: '#0f766e',
    bg: '#f0fdfa',
    wingRef: 'Ground–Floor 6 Labs',
    scope: 'Computer Center (019, 607), Language Labs (006-A, 606), Departmental Labs (101–317)',
    shapeType: 'circuit-node',
    rationale: 'Three connected graph nodes inside an arch frame echoing both circuit traces and campus route nodes.',
  },
  {
    id: 'sub-library',
    name: 'Library & Knowledge Center',
    shortCode: 'LIB',
    accent: '#0284c7',
    bg: '#f0f9ff',
    wingRef: 'A-Wing · F1 (113) & F6 (616)',
    scope: 'Library & Reading Room 113 (404 sq.m) and Digital Library 616 (151 sq.m)',
    shapeType: 'open-book',
    rationale: 'Minimal folded book leaves rising into an arch horizon for reading rooms and digital archives.',
  },
  {
    id: 'sub-admin',
    name: 'Administration & Admissions',
    shortCode: 'ADM',
    accent: '#b45309',
    bg: '#fffbeb',
    wingRef: 'A-Wing · Ground & F2',
    scope: 'Principal Cabin (010), Admission (012), Accounts (014), Reception (016), Placement (215)',
    shapeType: 'portal-pillar',
    rationale: 'Twin architectural pillars framing a welcoming doorway for student services and visitors.',
  },
  {
    id: 'sub-amenities',
    name: 'Workshops, Sports & Amenities',
    shortCode: 'CMP',
    accent: '#15803d',
    bg: '#f0fdf4',
    wingRef: 'Grounds & Common Areas',
    scope: 'Workshop (001), Canteen (006-B), Seminar Halls (216, 602), Turf Arena & Temple Lawn',
    shapeType: 'turf-shield',
    rationale: 'Combines courtyard turf lines with a gathering arch for common student life spaces.',
  },
];

export const TYPOGRAPHY_SCALE = [
  {
    level: 'L1 · Gateway & Building Fascia',
    font: 'Geist Sans / Bold Architectural Grotesque + Noto Sans Devanagari',
    digitalSpec: '28–36 px / 800 weight',
    physicalSpec: '120–240 mm cap height (readable at 30–60 m)',
    useCase: 'Main Gate Arch, Wing Top Fascia, Campus Monument Pylon',
  },
  {
    level: 'L2 · Corridor Directional & Floor Headers',
    font: 'Geist Sans SemiBold / Bold',
    digitalSpec: '18–22 px / 700 weight',
    physicalSpec: '45–75 mm cap height (readable at 8–18 m)',
    useCase: 'Hanging Corridor Blades, Lift Lobby Directories, Junction Signs',
  },
  {
    level: 'L3 · Room Number & Door Identification',
    font: 'Geist Mono Bold + Geist Sans Medium',
    digitalSpec: '14–16 px tabular / 700 weight',
    physicalSpec: '28–40 mm room code + 18 mm room title (readable at 2–5 m)',
    useCase: 'All 111 Room Door Plaques, Lab Identifiers, QR Anchor Headers',
  },
  {
    level: 'L4 · Secondary Micro-Copy, QR & Tactile',
    font: 'Geist Sans Regular + Grade-1 Braille Dot Array',
    digitalSpec: '11–13 px / ≥ 4.5:1 contrast',
    physicalSpec: '10–14 mm metadata + raised tactile strip at 1200 mm AFF',
    useCase: 'Wing/Floor sublabels, accessible instructions, QR scan instructions',
  },
];

export const PICTOGRAM_SET = [
  { id: 'entrance', label: 'Main Entrance', desc: 'A-Wing Canopy & Turnstile Porch' },
  { id: 'lift', label: 'Main Lifts (2)', desc: 'Central Core Step-Free Elevators (G–F6)' },
  { id: 'stair', label: 'Staircase', desc: '3 Main Cores + A-Wing Open MS Stair' },
  { id: 'accessible', label: 'Step-Free Accessible', desc: 'Workshop Ramp & Lift Priority Route' },
  { id: 'library', label: 'Library & Reading', desc: 'Room 113 (F1) & Digital Library 616 (F6)' },
  { id: 'lab', label: 'Computer / Tech Lab', desc: '27 Verified Labs across G–F6' },
  { id: 'studio', label: 'Visual Arts Studio', desc: 'Drawing Halls & Studios (Floors 4–5)' },
  { id: 'canteen', label: 'Canteen & Dining', desc: 'Room 006-B (Ground Floor)' },
  { id: 'firstaid', label: 'First Aid / Health', desc: 'Room 610-A (Sixth Floor)' },
  { id: 'emergency', label: 'Emergency Exit / Muster', desc: 'ISO 7010 Green/Red Safety Egress' },
  { id: 'parking', label: 'Campus Parking', desc: 'Front Driveway Bays & Visitor Drop-Off' },
  { id: 'qr', label: 'Scan QR Anchor', desc: 'Links Physical Sign to /scan/[id]' },
];

export const DIRECTIONAL_ARROWS = [
  { id: 'straight', label: 'Continue Straight', angle: 0, digitalMap: 'navigationService: straight' },
  { id: 'right', label: 'Turn Right', angle: 90, digitalMap: 'navigationService: right' },
  { id: 'left', label: 'Turn Left', angle: -90, digitalMap: 'navigationService: left' },
  { id: 'diag-right', label: 'Diagonal Connecting Wing', angle: 45, digitalMap: '31° Wing Connector' },
  { id: 'up-floor', label: 'Stairs / Lift Up', angle: -45, digitalMap: 'Floor Ascent (G → 6)' },
  { id: 'down-floor', label: 'Stairs / Lift Down', angle: 135, digitalMap: 'Floor Descent (6 → G)' },
  { id: 'u-turn', label: 'Reverse Direction', angle: 180, digitalMap: 'Off-route U-turn' },
  { id: 'arrive', label: 'Destination Here', angle: 0, isTarget: true, digitalMap: 'Arrived / Door Entry' },
];

export const SIGNAGE_FAMILY = [
  {
    id: 'S1',
    code: 'S1 · GATEWAY',
    name: 'Campus Gateway & Arrival Pylon',
    placement: 'Main Entrance off Eastern Express Highway & A-Wing Driveway Entry',
    dimensions: '2400 × 900 mm freestanding monolith (Proposed)',
    material: '4 mm Marine-grade Powder-coated ACP over galvanized steel frame + reflective vinyl & bilingual Marathi/English header',
    audienceNeed: 'Immediate campus recognition for first-time visitors, parents, and highway commuters + QR Quick-Start scan at gate.',
  },
  {
    id: 'S2',
    code: 'S2 · WING ID',
    name: 'Building & Wing Identification Fascia',
    placement: 'A-Wing Canopy Porch, Connecting Wing Junction, B-Wing Ramp Approach',
    dimensions: '1600 × 420 mm facade band / wall blade',
    material: '3 mm Brushed Anodized Aluminum plate with UV-cured wing color band (#1d4ed8 A-Wing / #0f766e Connecting / #6d28d9 B-Wing)',
    audienceNeed: 'Eliminates wing confusion between East A-Wing, angled Connecting Wing, and West B-Wing before entering.',
  },
  {
    id: 'S3',
    code: 'S3 · DIRECTIONAL',
    name: 'Corridor Junction & Overhead Directional Blade',
    placement: 'Reception 016 intersection, Central Lift Core junction, Connecting Wing bends (all 7 floors)',
    dimensions: '900 × 320 mm double-sided suspended or flag-mounted blade',
    material: '3 mm Matte Non-Glare Aluminum composite with exchangeable magnetic/slotted destination strips',
    audienceNeed: 'Clear decision-point arrows for multi-wing navigation without asking guards for verbal directions.',
  },
  {
    id: 'S4',
    code: 'S4 · ROOM PLAQUE',
    name: 'Department, Lab & Room Identification Plaque',
    placement: 'Latch side of door frame at 1400 mm AFF (111 verified campus rooms)',
    dimensions: '240 × 180 mm modular wall plate',
    material: '3 mm Matte ACP + raised tactile 3D acrylic room number + Grade-1 Braille strip + ISO QR /scan/[id] tile',
    audienceNeed: 'Instant room verification, floor/wing color confirmation, and one-tap onward navigation via QR.',
  },
  {
    id: 'S5',
    code: 'S5 · DIRECTORY',
    name: 'Floor Landing Directory & Map Board',
    placement: 'Central 2-Lift Lobby & Main Staircase Landings on Ground–Floor 6',
    dimensions: '900 × 1200 mm wall-mounted backlit/matte directory',
    material: 'Tempered low-iron glass / satin acrylic face over replaceable printed floor map & room index',
    audienceNeed: 'Lets students & guests orient themselves immediately upon exiting lifts or stairs.',
  },
  {
    id: 'S6',
    code: 'S6 · PARKING',
    name: 'Parking, Drop-Off & Pedestrian Flow Sign',
    placement: 'Main Gate Driveway, Visitor Drop-Off Bay, Workshop Service Approach',
    dimensions: '600 × 800 mm pole-mounted weatherproof sign',
    material: 'Reflective Micro-prismatic Vinyl on 3 mm Aluminum sheet',
    audienceNeed: 'Separates pedestrian lawn walkways from 2W/4W parking and highlights accessible drop-off.',
  },
  {
    id: 'S7',
    code: 'S7 · SAFETY',
    name: 'Emergency Egress, First Aid & Safety Signage',
    placement: 'All 4 Staircases (incl. A-Wing MS Stair), First Aid 610-A, Generator/Pump Rooms, Lawn Assembly Zone',
    dimensions: '300 × 400 mm photoluminescent wall / overhead sign',
    material: 'ISO 7010 Photoluminescent Rigid PVC / Aluminum (glows during power outage)',
    audienceNeed: 'Unambiguous evacuation guidance and First Aid location visibility under normal and emergency conditions.',
  },
  {
    id: 'S8',
    code: 'S8 · ACCESSIBLE',
    name: 'Step-Free Accessible Route & Lift Anchor',
    placement: 'B-Wing Workshop Ramp Approach, Reception 016, Central 2-Lift Core (G–F6)',
    dimensions: '300 × 300 mm high-contrast tactile plaque',
    material: 'High-contrast Matte Sky Blue (#0284c7) aluminum with raised wheelchair icon & Braille',
    audienceNeed: 'Guides wheelchair users and mobility-impaired visitors along ramp + lift paths without stair traps.',
  },
];

export const COLLATERAL_TEMPLATES = [
  {
    id: 'visiting-card',
    title: 'Institutional & Faculty Visiting Card',
    specs: '90 × 54 mm · 350 gsm matte warm stone stock · Spot UV `VP` arch emblem & QR vCard/Campus link',
  },
  {
    id: 'stationery',
    title: 'Official Letterhead & Circular Grid',
    specs: 'A4 (210 × 297 mm) · 100 gsm uncoated archival paper · Dual A/B wing geometric header & Sion footer',
  },
  {
    id: 'event-poster',
    title: 'Campus Welcome & Event Wayfinding Poster',
    specs: 'A2 / A3 poster grid · Color-coded zone badge + direct QR link to `/navigate` for guests & Hackathon participants',
  },
  {
    id: 'merch-lanyard',
    title: 'Visitor Pass Lanyard & Campus Merch Badge',
    specs: '20 mm woven satin lanyard (#1d4ed8) + 86 × 54 mm visitor ID card with built-in Emergency & Main Gate QR anchor',
  },
];

export const ROLLOUT_STRATEGY = [
  {
    phase: 'Phase 1 · Immediate Low-Cost Impact (Weeks 1–3)',
    focus: 'Digital Wayfinding + Priority QR & Lift Plaques',
    actions: [
      'Deploy Smart Campus Navigator web app (mobile Guided Voice, Live Map, 7 AICTE Floor Plans, 3D Explorer).',
      'Install waterproof vinyl QR plaques at 25 priority touchpoints (Main Gate, Reception 016, all 7 Lift Lobbies & Stair Landings).',
      'Place temporary high-visibility welcome totems at Main Gate & Reception during admissions/events.',
    ],
    estimatedEffort: 'Low physical cost — immediate campus usability.',
  },
  {
    phase: 'Phase 2 · Core Corridor & Safety Fabrication (Months 1–3)',
    focus: 'Directional Blades, Room Plates & Life Safety',
    actions: [
      'Install color-coded Wing ID fascia boards (`A`, `Connecting`, `B`) at building approaches and diagonal corridor bends.',
      'Mount modular aluminum room plaques across all 111 rooms with floor color strips and integrated QR codes.',
      'Upgrade all 4 staircase cores, First Aid (610-A), and B-Wing ramp with photoluminescent ISO safety & accessible plaques.',
    ],
    estimatedEffort: 'Medium fabrication budget — modular rails allow future room renames without reprinting whole boards.',
  },
  {
    phase: 'Phase 3 · Permanent Architecture & Brand Rollout (Months 3–6)',
    focus: 'Gateway Monoliths, Floor Directories & Stationery',
    actions: [
      'Erect weatherproof Gateway Arrival Pylon at Eastern Express Highway driveway and parking/drop-off directional posts.',
      'Install satin-acrylic Floor Directory boards in all 7 lift lobbies synchronized with locations.json.',
      'Roll out unified visiting cards, official stationery, event posters, and visitor lanyards across Administration & departments.',
    ],
    estimatedEffort: 'Full institutional transformation — One Campus, One Identity.',
  },
];
