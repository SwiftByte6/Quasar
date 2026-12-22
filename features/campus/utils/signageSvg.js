import { buildQrMatrix } from '@/features/campus/utils/qrMatrix';
import { getFloorLabel } from '@/features/campus/utils/coordinates';

function esc(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function qrRectsSvg(text, x0, y0, sizePx, dark = '#1c232d') {
  const matrix = buildQrMatrix(text);
  const n = matrix.length || 25;
  const cell = sizePx / n;
  const rects = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (matrix[r][c]) {
        rects.push(
          `<rect x="${(x0 + c * cell).toFixed(2)}" y="${(y0 + r * cell).toFixed(2)}" width="${(cell + 0.05).toFixed(2)}" height="${(cell + 0.05).toFixed(2)}" fill="${dark}"/>`
        );
      }
    }
  }
  return rects.join('');
}

export function triggerSvgDownload(svgString, filename) {
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Primary Institutional Emblem Lockup SVG (A-Wing & B-Wing united arch + engineering/arts core).
 */
export function buildPrimaryLogoSvg({ variant = 'light' } = {}) {
  const bg = variant === 'dark' ? '#1c232d' : '#ffffff';
  const fg = variant === 'dark' ? '#ffffff' : '#1c232d';
  const muted = variant === 'dark' ? '#94a3b8' : '#475569';
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 120" width="420" height="120">
  <rect width="420" height="120" rx="14" fill="${bg}"/>
  <g transform="translate(24, 18)">
    <rect width="84" height="84" rx="20" fill="#1d4ed8"/>
    <path d="M20 62 V42 A22 22 0 0 1 64 42 V62" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M31 62 V43 A11 11 0 0 1 53 43 V62" fill="none" stroke="#93c5fd" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="42" cy="42" r="4.5" fill="#ffffff"/>
    <path d="M18 67 H66" stroke="#dbeafe" stroke-width="3" stroke-linecap="round"/>
  </g>
  <text x="124" y="47" fill="${fg}" font-family="system-ui, -apple-system, sans-serif" font-size="25" font-weight="800" letter-spacing="0.5">VPPCOE&amp;VA</text>
  <text x="124" y="69" fill="${muted}" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="600">VASANTDADA PATIL COLLEGE OF ENGINEERING &amp; VISUAL ARTS</text>
  <text x="124" y="88" fill="#1d4ed8" font-family="system-ui, -apple-system, sans-serif" font-size="10.5" font-weight="700" letter-spacing="0.8">SION, MUMBAI · ONE CAMPUS · ONE WAYFINDING</text>
</svg>`;
}

/**
 * Department Sub-Logo SVG Symbol Markup for export or inline preview.
 */
export function buildSubLogoSvg(subLogo) {
  const shapes = {
    'gear-arch': `<path d="M22 60 V42 A18 18 0 0 1 58 42 V60" fill="none" stroke="${subLogo.accent}" stroke-width="5" stroke-linecap="round"/><circle cx="40" cy="42" r="7" fill="none" stroke="${subLogo.accent}" stroke-width="3.5"/><path d="M40 29 V33 M40 51 V55 M27 42 H31 M49 42 H53" stroke="${subLogo.accent}" stroke-width="3" stroke-linecap="round"/>`,
    'brush-arc': `<path d="M20 58 C20 30 60 30 60 58" fill="none" stroke="${subLogo.accent}" stroke-width="4.5" stroke-linecap="round"/><polygon points="40,22 48,40 40,56 32,40" fill="${subLogo.accent}" opacity="0.22" stroke="${subLogo.accent}" stroke-width="2.5"/>`,
    'circuit-node': `<path d="M22 58 V38 A18 18 0 0 1 58 38 V58" fill="none" stroke="${subLogo.accent}" stroke-width="4" stroke-linecap="round"/><path d="M28 52 L40 38 L52 52" fill="none" stroke="${subLogo.accent}" stroke-width="3" stroke-linecap="round"/><circle cx="28" cy="52" r="4" fill="${subLogo.accent}"/><circle cx="40" cy="38" r="4" fill="${subLogo.accent}"/><circle cx="52" cy="52" r="4" fill="${subLogo.accent}"/>`,
    'open-book': `<path d="M18 54 Q29 46 40 54 Q51 46 62 54 V32 Q51 24 40 32 Q29 24 18 32 Z" fill="${subLogo.accent}" opacity="0.16" stroke="${subLogo.accent}" stroke-width="3" stroke-linejoin="round"/><line x1="40" y1="32" x2="40" y2="54" stroke="${subLogo.accent}" stroke-width="2.5"/>`,
    'portal-pillar': `<path d="M24 60 V36 A16 16 0 0 1 56 36 V60" fill="none" stroke="${subLogo.accent}" stroke-width="4.5"/><rect x="33" y="42" width="14" height="18" rx="2" fill="${subLogo.accent}" opacity="0.25" stroke="${subLogo.accent}" stroke-width="2.5"/>`,
    'turf-shield': `<path d="M22 28 H58 V46 C58 56 40 63 40 63 C40 63 22 56 22 46 Z" fill="${subLogo.accent}" opacity="0.16" stroke="${subLogo.accent}" stroke-width="3"/><line x1="25" y1="43" x2="55" y2="43" stroke="${subLogo.accent}" stroke-width="2.5"/><circle cx="40" cy="43" r="5" fill="none" stroke="${subLogo.accent}" stroke-width="2.5"/>`,
  };
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 96" width="320" height="96">
  <rect width="320" height="96" rx="14" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
  <rect x="12" y="8" width="80" height="80" rx="16" fill="${subLogo.bg}"/>
  <g transform="translate(12, 8)">${shapes[subLogo.shapeType] || shapes['gear-arch']}</g>
  <rect x="106" y="18" width="42" height="18" rx="5" fill="${subLogo.accent}"/>
  <text x="127" y="31" fill="#ffffff" font-family="monospace" font-size="10" font-weight="800" text-anchor="middle">${esc(subLogo.shortCode)}</text>
  <text x="106" y="54" fill="#1c232d" font-family="system-ui, sans-serif" font-size="14" font-weight="800">${esc(subLogo.name)}</text>
  <text x="106" y="72" fill="#475569" font-family="system-ui, sans-serif" font-size="10" font-weight="600">${esc(subLogo.wingRef)}</text>
</svg>`;
}

/**
 * Generates any physical signage template (S1–S8) bound to live campus data where relevant.
 */
export function buildSignageTemplateSvg(signId, { room = null, floor = null, floorRooms = [] } = {}) {
  if (signId === 'S1') {
    const qr = qrRectsSvg('/scan/tp-main-entrance', 392, 148, 72, '#1c232d');
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 250" width="500" height="250">
  <rect width="500" height="250" rx="14" fill="#1c232d"/>
  <rect x="0" y="0" width="16" height="250" fill="#1d4ed8"/>
  <rect x="16" y="0" width="484" height="58" fill="#1d4ed8"/>
  <text x="36" y="28" fill="#ffffff" font-family="system-ui, sans-serif" font-size="18" font-weight="800">VPPCOE&amp;VA · CAMPUS GATEWAY</text>
  <text x="36" y="47" fill="#dbeafe" font-family="system-ui, sans-serif" font-size="11" font-weight="600">VASANTDADA PATIL COLLEGE OF ENGINEERING &amp; VISUAL ARTS · SION, MUMBAI</text>
  <text x="36" y="90" fill="#f8fafc" font-family="system-ui, sans-serif" font-size="14" font-weight="700">← A-WING · Reception 016 · Admissions 012 · Lifts</text>
  <text x="36" y="118" fill="#99f6e4" font-family="system-ui, sans-serif" font-size="14" font-weight="700">↑ CONNECTING WING · Exam 003 · Canteen 006-B</text>
  <text x="36" y="146" fill="#ddd6fe" font-family="system-ui, sans-serif" font-size="14" font-weight="700">→ B-WING · Workshop 001 · Step-Free Ramp · Visual Arts</text>
  <text x="36" y="176" fill="#bbf7d0" font-family="system-ui, sans-serif" font-size="13" font-weight="700">★ SPORTS TURF ARENA &amp; SARASWATI TEMPLE LAWN</text>
  <rect x="382" y="138" width="92" height="96" rx="10" fill="#ffffff"/>
  ${qr}
  <text x="428" y="230" fill="#1d4ed8" font-family="system-ui, sans-serif" font-size="8.5" font-weight="800" text-anchor="middle">SCAN TO NAVIGATE</text>
  <text x="36" y="220" fill="#94a3b8" font-family="monospace" font-size="10">S1 MONUMENT PYLON · VPP-TP-GATE · BILINGUAL MARATHI / ENGLISH</text>
</svg>`;
  }

  if (signId === 'S2') {
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 220" width="500" height="220">
  <rect width="500" height="220" rx="12" fill="#f7f7f4" stroke="#cbd5e1" stroke-width="2"/>
  <g transform="translate(20, 18)">
    <rect width="144" height="184" rx="12" fill="#ffffff" stroke="#1d4ed8" stroke-width="3"/>
    <rect width="144" height="52" rx="10" fill="#1d4ed8"/>
    <text x="72" y="34" fill="#ffffff" font-family="system-ui, sans-serif" font-size="22" font-weight="800" text-anchor="middle">A-WING</text>
    <text x="72" y="78" fill="#1c232d" font-family="system-ui, sans-serif" font-size="11" font-weight="700" text-anchor="middle">EAST ANCHOR</text>
    <text x="72" y="98" fill="#475569" font-family="system-ui, sans-serif" font-size="9.5" text-anchor="middle">Reception 016 · Admissions</text>
    <text x="72" y="114" fill="#475569" font-family="system-ui, sans-serif" font-size="9.5" text-anchor="middle">Library 113 · Placement 215</text>
    <text x="72" y="130" fill="#475569" font-family="system-ui, sans-serif" font-size="9.5" text-anchor="middle">Central 2-Lift Core (G–F6)</text>
    <rect x="20" y="148" width="104" height="22" rx="6" fill="#eff6ff"/>
    <text x="72" y="163" fill="#1d4ed8" font-family="monospace" font-size="10" font-weight="800" text-anchor="middle">50 ROOMS · BLUE</text>
  </g>
  <g transform="translate(178, 18)">
    <rect width="144" height="184" rx="12" fill="#ffffff" stroke="#0f766e" stroke-width="3"/>
    <rect width="144" height="52" rx="10" fill="#0f766e"/>
    <text x="72" y="32" fill="#ffffff" font-family="system-ui, sans-serif" font-size="16" font-weight="800" text-anchor="middle">CONNECTING</text>
    <text x="72" y="78" fill="#1c232d" font-family="system-ui, sans-serif" font-size="11" font-weight="700" text-anchor="middle">31° DIAGONAL SPINE</text>
    <text x="72" y="98" fill="#475569" font-family="system-ui, sans-serif" font-size="9.5" text-anchor="middle">Exam Section 003</text>
    <text x="72" y="114" fill="#475569" font-family="system-ui, sans-serif" font-size="9.5" text-anchor="middle">Canteen 006-B · Lang Lab</text>
    <text x="72" y="130" fill="#475569" font-family="system-ui, sans-serif" font-size="9.5" text-anchor="middle">A-Wing ↔ B-Wing Link</text>
    <rect x="20" y="148" width="104" height="22" rx="6" fill="#f0fdfa"/>
    <text x="72" y="163" fill="#0f766e" font-family="monospace" font-size="10" font-weight="800" text-anchor="middle">BRIDGE · TEAL</text>
  </g>
  <g transform="translate(336, 18)">
    <rect width="144" height="184" rx="12" fill="#ffffff" stroke="#6d28d9" stroke-width="3"/>
    <rect width="144" height="52" rx="10" fill="#6d28d9"/>
    <text x="72" y="34" fill="#ffffff" font-family="system-ui, sans-serif" font-size="22" font-weight="800" text-anchor="middle">B-WING</text>
    <text x="72" y="78" fill="#1c232d" font-family="system-ui, sans-serif" font-size="11" font-weight="700" text-anchor="middle">WEST STUDIO WING</text>
    <text x="72" y="98" fill="#475569" font-family="system-ui, sans-serif" font-size="9.5" text-anchor="middle">Workshop 001 &amp; Ramp</text>
    <text x="72" y="114" fill="#475569" font-family="system-ui, sans-serif" font-size="9.5" text-anchor="middle">Drawing Halls 402–403</text>
    <text x="72" y="130" fill="#475569" font-family="system-ui, sans-serif" font-size="9.5" text-anchor="middle">Visual Arts Studios (F4–F5)</text>
    <rect x="20" y="148" width="104" height="22" rx="6" fill="#f5f3ff"/>
    <text x="72" y="163" fill="#6d28d9" font-family="monospace" font-size="10" font-weight="800" text-anchor="middle">61 ROOMS · VIOLET</text>
  </g>
</svg>`;
  }

  if (signId === 'S3') {
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 220" width="500" height="220">
  <rect width="500" height="220" rx="12" fill="#1c232d"/>
  <rect x="18" y="18" width="464" height="44" rx="8" fill="#1d4ed8"/>
  <text x="34" y="45" fill="#ffffff" font-family="system-ui, sans-serif" font-size="16" font-weight="800">↑  MAIN LIFTS (G–F6) · CENTRAL CORE HUB</text>
  <rect x="18" y="72" width="464" height="44" rx="8" fill="#273244"/>
  <text x="34" y="99" fill="#ffffff" font-family="system-ui, sans-serif" font-size="16" font-weight="800">→  A-WING · Library 113 · Seminar 216 · Offices</text>
  <rect x="18" y="126" width="464" height="44" rx="8" fill="#0f766e"/>
  <text x="34" y="153" fill="#ffffff" font-family="system-ui, sans-serif" font-size="16" font-weight="800">↖  CONNECTING → B-WING · Labs &amp; Studios</text>
  <text x="20" y="198" fill="#94a3b8" font-family="monospace" font-size="10.5">S3 SUSPENDED CORRIDOR BLADE · MATTE ALUMINIUM · 900×320 mm</text>
</svg>`;
  }

  if (signId === 'S4') {
    const loc = room || {
      id: 'room-113',
      roomNumber: '113',
      name: 'Library & Reading Room',
      floorId: 'floor-1',
      wing: 'A',
      type: 'Library',
      areaSqm: 404,
    };
    const wingColor = loc.wing === 'B' ? '#6d28d9' : '#1d4ed8';
    const floorTitle = getFloorLabel(loc.floorId || 'ground');
    const qr = qrRectsSvg(`/scan/tp-${loc.floorId}-lift`, 356, 86, 98, '#1c232d');
    const destQr = qrRectsSvg(`/navigate?to=${loc.id}`, 356, 86, 98, '#1c232d');
    void qr;
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 240" width="500" height="240">
  <rect width="500" height="240" rx="14" fill="#ffffff" stroke="${wingColor}" stroke-width="4"/>
  <rect x="0" y="0" width="500" height="58" rx="10" fill="${wingColor}"/>
  <text x="24" y="28" fill="#ffffff" font-family="system-ui, sans-serif" font-size="14" font-weight="800">VPPCOE&amp;VA · WING ${esc(loc.wing)} · ${esc(floorTitle).toUpperCase()}</text>
  <text x="24" y="47" fill="#dbeafe" font-family="system-ui, sans-serif" font-size="11" font-weight="600">${esc(loc.type).toUpperCase()} IDENTIFICATION PLAQUE</text>
  <text x="24" y="114" fill="#1c232d" font-family="monospace" font-size="44" font-weight="800">${esc(loc.roomNumber)}</text>
  <text x="24" y="148" fill="#1c232d" font-family="system-ui, sans-serif" font-size="19" font-weight="700">${esc(loc.name).slice(0, 30)}</text>
  <text x="24" y="172" fill="#475569" font-family="system-ui, sans-serif" font-size="11.5" font-weight="600">Certified Carpet Area: ${loc.areaSqm > 0 ? `${loc.areaSqm} sq.m` : 'Common Anchor'} · Accessible via Main Lifts</text>
  <rect x="24" y="190" width="290" height="28" rx="6" fill="#f1f5f9"/>
  <text x="36" y="208" fill="#334155" font-family="monospace" font-size="11" font-weight="700">TACTILE BRAILLE BAND · 1400 mm AFF · 3mm ACP</text>
  <rect x="346" y="76" width="118" height="142" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
  ${destQr}
  <text x="405" y="204" fill="${wingColor}" font-family="system-ui, sans-serif" font-size="9" font-weight="800" text-anchor="middle">SCAN FOR DIRECTIONS</text>
</svg>`;
  }

  if (signId === 'S5') {
    const fl = floor || { id: 'floor-1', label: 'First Floor', shortLabel: '1' };
    const list = (floorRooms || []).slice(0, 10);
    const leftCol = list.slice(0, 5);
    const rightCol = list.slice(5, 10);
    const renderRows = (arr, xPos) =>
      arr
        .map(
          (r, idx) =>
            `<text x="${xPos}" y="${102 + idx * 24}" fill="#1d4ed8" font-family="monospace" font-size="12" font-weight="800">${esc(r.roomNumber)}</text>` +
            `<text x="${xPos + 48}" y="${102 + idx * 24}" fill="#1c232d" font-family="system-ui, sans-serif" font-size="11.5" font-weight="600">${esc(r.name).slice(0, 22)}</text>`
        )
        .join('');
    const qr = qrRectsSvg(`/scan/tp-${fl.id}-lift`, 420, 14, 46, '#ffffff');
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 250" width="500" height="250">
  <rect width="500" height="250" rx="14" fill="#ffffff" stroke="#1c232d" stroke-width="3"/>
  <rect width="500" height="72" rx="10" fill="#1c232d"/>
  <text x="24" y="34" fill="#ffffff" font-family="system-ui, sans-serif" font-size="20" font-weight="800">${esc(fl.label).toUpperCase()} DIRECTORY</text>
  <text x="24" y="54" fill="#93c5fd" font-family="system-ui, sans-serif" font-size="11" font-weight="600">YOU ARE HERE · CENTRAL LIFT LOBBY · A-WING &amp; B-WING INDEX</text>
  ${qr}
  ${renderRows(leftCol, 24)}
  ${renderRows(rightCol, 258)}
  <text x="24" y="232" fill="#64748b" font-family="monospace" font-size="10">S5 SATIN ACRYLIC LOBBY BOARD · ${floorRooms.length} VERIFIED SPACES ON ${esc(fl.label).toUpperCase()}</text>
</svg>`;
  }

  if (signId === 'S6') {
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 230" width="500" height="230">
  <rect width="500" height="230" rx="14" fill="#ffffff" stroke="#1c232d" stroke-width="3"/>
  <rect width="500" height="62" rx="10" fill="#1e3a8a"/>
  <rect x="20" y="13" width="36" height="36" rx="8" fill="#ffffff"/>
  <text x="38" y="39" fill="#1e3a8a" font-family="system-ui, sans-serif" font-size="24" font-weight="900" text-anchor="middle">P</text>
  <text x="72" y="32" fill="#ffffff" font-family="system-ui, sans-serif" font-size="18" font-weight="800">CAMPUS PARKING &amp; TRANSPORT</text>
  <text x="72" y="49" fill="#dbeafe" font-family="system-ui, sans-serif" font-size="11">EEH DRIVEWAY ENTRY · SION CAMPUS</text>
  <text x="26" y="96" fill="#1c232d" font-family="system-ui, sans-serif" font-size="14" font-weight="700">→  4-WHEELER &amp; VISITOR DROP-OFF · Front Driveway Bay</text>
  <text x="26" y="128" fill="#0284c7" font-family="system-ui, sans-serif" font-size="14" font-weight="700">♿  ACCESSIBLE DROP-OFF · A-Wing Canopy &amp; B-Wing Ramp</text>
  <text x="26" y="160" fill="#15803d" font-family="system-ui, sans-serif" font-size="14" font-weight="700">↑  PEDESTRIAN LAWN WALKWAY · Speed Limit 10 km/h</text>
  <text x="26" y="206" fill="#64748b" font-family="monospace" font-size="10">S6 REFLECTIVE VINYL ON 3mm ALUMINIUM · OUTDOOR WEATHERPROOF</text>
</svg>`;
  }

  if (signId === 'S7') {
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 230" width="500" height="230">
  <rect width="500" height="230" rx="14" fill="#ffffff" stroke="#dc2626" stroke-width="4"/>
  <rect width="244" height="175" x="14" y="14" rx="10" fill="#15803d"/>
  <text x="136" y="54" fill="#ffffff" font-family="system-ui, sans-serif" font-size="22" font-weight="900" text-anchor="middle">EMERGENCY EXIT</text>
  <text x="136" y="84" fill="#dcfce7" font-family="system-ui, sans-serif" font-size="13" font-weight="700" text-anchor="middle">4 VERIFIED STAIR CORES</text>
  <text x="136" y="106" fill="#ffffff" font-family="system-ui, sans-serif" font-size="11.5" text-anchor="middle">A-Wing · Central · B-Wing · MS Stair</text>
  <text x="136" y="150" fill="#ffffff" font-family="system-ui, sans-serif" font-size="15" font-weight="800" text-anchor="middle">ASSEMBLY: FRONT LAWN →</text>
  <rect width="214" height="175" x="272" y="14" rx="10" fill="#dc2626"/>
  <text x="379" y="54" fill="#ffffff" font-family="system-ui, sans-serif" font-size="22" font-weight="900" text-anchor="middle">+ FIRST AID</text>
  <text x="379" y="86" fill="#fee2e2" font-family="system-ui, sans-serif" font-size="14" font-weight="700" text-anchor="middle">ROOM 610-A (FLOOR 6)</text>
  <text x="379" y="114" fill="#ffffff" font-family="system-ui, sans-serif" font-size="11.5" text-anchor="middle">DO NOT USE LIFTS DURING FIRE</text>
  <text x="379" y="150" fill="#ffffff" font-family="system-ui, sans-serif" font-size="12.5" font-weight="800" text-anchor="middle">GROUND SECURITY: RECEPTION 016</text>
  <text x="20" y="212" fill="#475569" font-family="monospace" font-size="10">S7 PHOTOLUMINESCENT ISO 7010 SAFETY SIGNAGE · GLOWS IN POWER OUTAGE</text>
</svg>`;
  }

  // S8 Accessible Route
  const accQr = qrRectsSvg('/scan/tp-ground-lift', 382, 72, 86, '#1c232d');
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 220" width="500" height="220">
  <rect width="500" height="220" rx="14" fill="#0284c7"/>
  <text x="28" y="42" fill="#ffffff" font-family="system-ui, sans-serif" font-size="22" font-weight="900">♿  STEP-FREE ACCESSIBLE ROUTE</text>
  <text x="28" y="72" fill="#e0f2fe" font-family="system-ui, sans-serif" font-size="13.5" font-weight="700">1. Ground Entrance Ramp → B-Wing Workshop 001 / Reception 016</text>
  <text x="28" y="102" fill="#e0f2fe" font-family="system-ui, sans-serif" font-size="13.5" font-weight="700">2. Central 2-Lift Core → Direct Access to Ground–Floor 6</text>
  <text x="28" y="132" fill="#e0f2fe" font-family="system-ui, sans-serif" font-size="13.5" font-weight="700">3. Floor 6 Accessible Toilet verified adjacent to Main Lifts</text>
  <rect x="372" y="62" width="106" height="132" rx="10" fill="#ffffff"/>
  ${accQr}
  <text x="425" y="180" fill="#0284c7" font-family="system-ui, sans-serif" font-size="8.5" font-weight="800" text-anchor="middle">STEP-FREE DIGITAL GUIDE</text>
  <text x="28" y="192" fill="#bae6fd" font-family="monospace" font-size="10.5">S8 HIGH-CONTRAST TACTILE &amp; BRAILLE · CONNECTED TO accessibleOnly GRAPH</text>
</svg>`;
}

/**
 * Generates downloadable Brand Collateral SVGs (Visiting Card, Stationery, Poster, Visitor Pass).
 */
export function buildCollateralSvg(id) {
  if (id === 'visiting-card') {
    const qr = qrRectsSvg('/scan/tp-ground-reception', 316, 128, 72, '#1c232d');
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 230" width="420" height="230">
  <rect width="420" height="230" rx="14" fill="#f7f7f4" stroke="#cbd5e1" stroke-width="2"/>
  <rect width="420" height="14" fill="#1d4ed8"/>
  <rect x="26" y="34" width="46" height="46" rx="11" fill="#1d4ed8"/>
  <path d="M36 66 V54 A13 13 0 0 1 62 54 V66" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>
  <text x="86" y="54" fill="#1c232d" font-family="system-ui, sans-serif" font-size="16" font-weight="800">VPPCOE&amp;VA</text>
  <text x="86" y="72" fill="#475569" font-family="system-ui, sans-serif" font-size="10" font-weight="600">Faculty &amp; Administration Office · A-Wing</text>
  <text x="26" y="122" fill="#1c232d" font-family="system-ui, sans-serif" font-size="18" font-weight="800">Admissions &amp; Campus Desk</text>
  <text x="26" y="144" fill="#1d4ed8" font-family="system-ui, sans-serif" font-size="12" font-weight="700">Room 016 · Ground Floor Reception</text>
  <text x="26" y="176" fill="#475569" font-family="system-ui, sans-serif" font-size="10.5">Eastern Express Highway, Sion, Mumbai – 400022</text>
  <text x="26" y="196" fill="#64748b" font-family="monospace" font-size="10">Scan QR for turn-by-turn indoor directions</text>
  <rect x="308" y="120" width="88" height="88" rx="8" fill="#ffffff" stroke="#e2e8f0"/>
  ${qr}
</svg>`;
  }

  if (id === 'stationery') {
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 440" width="360" height="440">
  <rect width="360" height="440" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
  <rect width="360" height="10" fill="#1d4ed8"/>
  <rect x="24" y="28" width="38" height="38" rx="9" fill="#1d4ed8"/>
  <path d="M33 55 V45 A10 10 0 0 1 53 45 V55" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
  <text x="72" y="44" fill="#1c232d" font-family="system-ui, sans-serif" font-size="12.5" font-weight="800">VASANTDADA PATIL PRATISHTHAN'S</text>
  <text x="72" y="60" fill="#1d4ed8" font-family="system-ui, sans-serif" font-size="10" font-weight="700">COLLEGE OF ENGINEERING &amp; VISUAL ARTS · SION, MUMBAI</text>
  <line x1="24" y1="80" x2="336" y2="80" stroke="#e2e8f0" stroke-width="1.5"/>
  <rect x="24" y="102" width="120" height="10" rx="3" fill="#e2e8f0"/>
  <rect x="24" y="124" width="312" height="7" rx="3" fill="#f1f5f9"/>
  <rect x="24" y="140" width="290" height="7" rx="3" fill="#f1f5f9"/>
  <rect x="24" y="156" width="300" height="7" rx="3" fill="#f1f5f9"/>
  <rect x="24" y="182" width="240" height="7" rx="3" fill="#f1f5f9"/>
  <line x1="24" y1="392" x2="336" y2="392" stroke="#1d4ed8" stroke-width="2"/>
  <rect x="24" y="402" width="100" height="5" fill="#1d4ed8"/>
  <rect x="130" y="402" width="100" height="5" fill="#0f766e"/>
  <rect x="236" y="402" width="100" height="5" fill="#6d28d9"/>
  <text x="180" y="424" fill="#64748b" font-family="system-ui, sans-serif" font-size="9" font-weight="600" text-anchor="middle">CTS 126/1 · Padmabhushan Vasantdada Patil Marg · Mumbai 400022</text>
</svg>`;
  }

  if (id === 'event-poster') {
    const qr = qrRectsSvg('/navigate', 136, 260, 88, '#1c232d');
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 440" width="360" height="440">
  <rect width="360" height="440" rx="14" fill="#1c232d"/>
  <rect width="360" height="118" rx="14" fill="#1d4ed8"/>
  <text x="26" y="44" fill="#dbeafe" font-family="monospace" font-size="11" font-weight="700">QUASAR · VPPCOE&amp;VA CAMPUS</text>
  <text x="26" y="76" fill="#ffffff" font-family="system-ui, sans-serif" font-size="24" font-weight="900">WELCOME TO CAMPUS</text>
  <text x="26" y="98" fill="#e0f2fe" font-family="system-ui, sans-serif" font-size="12" font-weight="600">Scan to launch Voice &amp; Live 2D Route Guidance</text>
  <rect x="26" y="138" width="146" height="44" rx="8" fill="#273244"/>
  <text x="38" y="158" fill="#93c5fd" font-family="system-ui, sans-serif" font-size="10" font-weight="800">A-WING · SEMINAR 216</text>
  <text x="38" y="173" fill="#ffffff" font-family="system-ui, sans-serif" font-size="11">Second Floor East</text>
  <rect x="188" y="138" width="146" height="44" rx="8" fill="#273244"/>
  <text x="200" y="158" fill="#99f6e4" font-family="system-ui, sans-serif" font-size="10" font-weight="800">FIRST FLOOR · LIB 113</text>
  <text x="200" y="173" fill="#ffffff" font-family="system-ui, sans-serif" font-size="11">Main Lifts / Stairs</text>
  <rect x="26" y="196" width="308" height="42" rx="8" fill="#6d28d9"/>
  <text x="180" y="221" fill="#ffffff" font-family="system-ui, sans-serif" font-size="12" font-weight="800" text-anchor="middle">STEP-FREE ACCESS VIA CENTRAL 2-LIFT CORE</text>
  <rect x="122" y="250" width="116" height="132" rx="12" fill="#ffffff"/>
  ${qr}
  <text x="180" y="368" fill="#1d4ed8" font-family="system-ui, sans-serif" font-size="10" font-weight="800" text-anchor="middle">OPEN CAMPUS GUIDE</text>
  <text x="180" y="416" fill="#94a3b8" font-family="monospace" font-size="10" text-anchor="middle">ONE CAMPUS · ONE IDENTITY · ONE WAYFINDING</text>
</svg>`;
  }

  // merch-lanyard
  const qr = qrRectsSvg('/scan/tp-main-entrance', 92, 236, 96, '#1c232d');
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 400" width="280" height="400">
  <rect x="116" y="0" width="48" height="62" fill="#1d4ed8"/>
  <text x="140" y="36" fill="#ffffff" font-family="monospace" font-size="10" font-weight="800" text-anchor="middle" transform="rotate(-90 140 36)">VPP</text>
  <rect x="24" y="60" width="232" height="324" rx="18" fill="#ffffff" stroke="#1d4ed8" stroke-width="3"/>
  <rect x="112" y="72" width="56" height="10" rx="5" fill="#e2e8f0"/>
  <rect x="24" y="92" width="232" height="58" fill="#1d4ed8"/>
  <text x="140" y="118" fill="#ffffff" font-family="system-ui, sans-serif" font-size="17" font-weight="900" text-anchor="middle">CAMPUS VISITOR</text>
  <text x="140" y="137" fill="#dbeafe" font-family="system-ui, sans-serif" font-size="10.5" font-weight="600" text-anchor="middle">VPPCOE&amp;VA · SION, MUMBAI</text>
  <text x="140" y="182" fill="#1c232d" font-family="system-ui, sans-serif" font-size="14" font-weight="800" text-anchor="middle">GUEST / PARENT PASS</text>
  <text x="140" y="204" fill="#475569" font-family="system-ui, sans-serif" font-size="10.5" text-anchor="middle">Report to Reception 016 (A-Wing)</text>
  <rect x="82" y="226" width="116" height="128" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
  ${qr}
  <text x="140" y="346" fill="#1d4ed8" font-family="system-ui, sans-serif" font-size="9" font-weight="800" text-anchor="middle">SCAN FOR VOICE NAVIGATION</text>
</svg>`;
}
