import * as THREE from 'three';

// Shared procedural PBR textures grounded in actual VPPCOE&VA photos (Images 1–5 & PHOTO-1/2).
// Using CanvasTexture avoids external CORS/network flakiness and loads instantaneously on laptops.

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function createPlasterTexture(baseHex, streakHex, repeatX = 4, repeatY = 2) {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  // Subtle Mumbai monsoon weathering & plaster grain
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = Math.random() * 2.2 + 0.5;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.035)';
    ctx.fillRect(x, y, r, r);
  }
  ctx.fillStyle = streakHex;
  for (let i = 0; i < 18; i++) {
    const x = Math.random() * 256;
    ctx.fillRect(x, 0, 1 + Math.random() * 3, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createJaliTexture() {
  // Perforated concrete ventilation block grid matching stairwell bays in Image 5
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#c8c2b6';
  ctx.fillRect(0, 0, 256, 256);
  const cols = 8;
  const rows = 8;
  const cw = 256 / cols;
  const ch = 256 / rows;
  ctx.fillStyle = '#2d3136';
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      ctx.fillRect(k * cw + 5, r * ch + 5, cw - 10, ch - 10);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(k * cw + 4, r * ch + 4, cw - 8, ch - 8);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createKotaTileTexture() {
  // Grey stone/kota corridor tile floor matching Images 1 & 2
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#b4b8b5';
  ctx.fillRect(0, 0, 256, 256);
  const step = 64;
  for (let x = 0; x < 256; x += step) {
    for (let y = 0; y < 256; y += step) {
      const shade = 172 + ((x + y) % 128 === 0 ? 8 : -6);
      ctx.fillStyle = `rgb(${shade},${shade + 2},${shade - 1})`;
      ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
    }
  }
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  ctx.strokeStyle = '#7e8380';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += step) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRibbonWindowTexture() {
  // Sliding glass aluminum-mullion ribbon windows matching Images 1 & 5
  const [c, ctx] = makeCanvas(512, 128);
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, '#3e5366');
  grad.addColorStop(0.5, '#263544');
  grad.addColorStop(1, '#1e2833');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 128);

  // Subtle interior reflection stripes
  ctx.fillStyle = 'rgba(220,235,250,0.12)';
  for (let i = 0; i < 512; i += 64) {
    ctx.fillRect(i + 8, 12, 14, 104);
  }
  // Security grille horizontal bars (Image 5)
  ctx.strokeStyle = 'rgba(200,205,210,0.45)';
  ctx.lineWidth = 2;
  for (let y = 26; y < 120; y += 24) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
  }
  // Aluminum vertical mullions
  ctx.fillStyle = '#aeb5bc';
  for (let x = 0; x <= 512; x += 64) {
    ctx.fillRect(x - 3, 0, 6, 128);
  }
  ctx.fillRect(0, 0, 512, 8);
  ctx.fillRect(0, 120, 512, 8);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPurpleCrestTexture() {
  // Deep purple ESTD. 1990 feature wall matching Image 3
  const [c, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#47227a';
  ctx.fillRect(0, 0, 512, 256);

  // Pediment triangle
  ctx.fillStyle = '#f3f4f6';
  ctx.beginPath();
  ctx.moveTo(256, 36);
  ctx.lineTo(340, 74);
  ctx.lineTo(172, 74);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#47227a';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ESTD. 1990', 256, 66);

  // Title banner
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText("VASANTDADA PATIL PRATISHTHAN'S", 256, 102);

  // Pillars + center emblem
  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(172, 114, 24, 92);
  ctx.fillRect(316, 114, 24, 92);
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(256, 158, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#47227a';
  ctx.beginPath();
  ctx.arc(256, 158, 12, 0, Math.PI * 2);
  ctx.fill();

  // Base curve
  ctx.fillStyle = '#f3f4f6';
  ctx.fillRect(140, 212, 232, 16);
  ctx.fillStyle = '#47227a';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.fillText('ENGINEERING · VISUAL ARTS · ARCHITECTURE', 256, 224);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSignTexture(bgHex, fgHex, text, fontSize = 44) {
  const [c, ctx] = makeCanvas(512, 96);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 96);
  ctx.fillStyle = fgHex;
  ctx.font = `800 ${fontSize}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 50);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRedBannerTexture() {
  // High-res 16:1 canvas matching the 19.5m x 1.15m A-Wing fascia board
  const W = 2048;
  const H = 128;
  const [c, ctx] = makeCanvas(W, H);
  ctx.fillStyle = '#a3161d';
  ctx.fillRect(0, 0, W, H);

  // Subtle top & bottom architectural trim border
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, W - 16, H - 16);

  // Crisp bright white college name centered with safe margins
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 52px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.fillText(
    "VASANTDADA PATIL PRATISHTHAN'S COLLEGE OF ENGINEERING & VISUAL ARTS",
    W / 2,
    H / 2 + 2,
    W - 80
  );

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createGrassTexture() {
  // Natural lush campus lawn texture with mowed strips & micro blade grain (Image 7)
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#4a8533';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 195, 75, 0.14)' : 'rgba(25, 65, 20, 0.12)';
    ctx.fillRect(i * 64, 0, 64, 512);
  }
  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const shade = i % 3 === 0 ? '#67a645' : i % 3 === 1 ? '#366b22' : '#7cb556';
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, 2, 4);
  }
  // Subtle dry patches like real lawn in Image 7
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = 'rgba(148, 132, 74, 0.14)';
    ctx.beginPath();
    ctx.arc(Math.random() * 512, Math.random() * 512, 10 + Math.random() * 22, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAsphaltTexture() {
  // Textured bitumen road surface with aggregate speckle
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#3f454c';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 12000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.14)';
    ctx.fillRect(x, y, 2, 2);
  }
  // Subtle tire wear lanes
  ctx.fillStyle = 'rgba(20,24,28,0.18)';
  ctx.fillRect(110, 0, 70, 512);
  ctx.fillRect(330, 0, 70, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoilTexture() {
  // Compacted Mumbai red-brown laterite soil texture (PHOTO-1)
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#925533';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4000; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(65,30,15,0.16)' : 'rgba(185,120,78,0.14)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2.5, 2.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createConcreteSlabTexture() {
  // Subtle architectural concrete/terrazzo slab texture so slabs never look flat white
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#bcc3ca';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(40,50,60,0.07)';
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.strokeStyle = 'rgba(85, 95, 108, 0.25)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPaverGroundTexture() {
  // Interlocking stone paver blocks for campus walkways, courtyard & ground apron
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#9ea6ae';
  ctx.fillRect(0, 0, 256, 256);
  const w = 32;
  const h = 16;
  for (let row = 0; row < 256 / h; row++) {
    const offset = (row % 2) * (w / 2);
    for (let col = -1; col < 256 / w + 1; col++) {
      const shade = 148 + ((row * 7 + col * 13) % 24) - 12;
      ctx.fillStyle = `rgb(${shade + 4},${shade + 5},${shade + 2})`;
      ctx.fillRect(col * w + offset + 1, row * h + 1, w - 2, h - 2);
    }
  }
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.05)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 1.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 12);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGroundLobbyTileTexture() {
  // Polished granite/kota lobby floor tile for ground-floor central core & entrance porch
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#9aa39e';
  ctx.fillRect(0, 0, 256, 256);
  const step = 64;
  for (let x = 0; x < 256; x += step) {
    for (let y = 0; y < 256; y += step) {
      const alt = ((x + y) / step) % 2 === 0;
      ctx.fillStyle = alt ? '#aeb5b0' : '#969e9a';
      ctx.fillRect(x + 1.5, y + 1.5, step - 3, step - 3);
    }
  }
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.07)' : 'rgba(20,25,30,0.06)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  ctx.strokeStyle = '#6f7673';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += step) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLiftShaftTexture() {
  // Architectural paneled steel-blue & glazed elevator core cladding
  const [c, ctx] = makeCanvas(256, 512);
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, '#164e78');
  grad.addColorStop(0.5, '#1e6ca3');
  grad.addColorStop(1, '#164e78');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  // Subtle architectural cladding horizontal joints & vertical mullions
  ctx.strokeStyle = 'rgba(215, 235, 255, 0.25)';
  ctx.lineWidth = 2;
  for (let y = 0; y <= 512; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(15, 35, 58, 0.38)';
  ctx.fillRect(0, 0, 14, 512);
  ctx.fillRect(122, 0, 12, 512);
  ctx.fillRect(242, 0, 14, 512);

  // Subtle glazed shaft reflection bands
  ctx.fillStyle = 'rgba(186, 230, 253, 0.14)';
  ctx.fillRect(28, 8, 22, 496);
  ctx.fillRect(148, 8, 22, 496);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBrushedSteelTexture() {
  // Brushed stainless steel texture for elevator doors & frames
  const [c, ctx] = makeCanvas(128, 256);
  const grad = ctx.createLinearGradient(0, 0, 128, 0);
  grad.addColorStop(0, '#9aa5b4');
  grad.addColorStop(0.35, '#cbd5e1');
  grad.addColorStop(0.65, '#b4c0cf');
  grad.addColorStop(1, '#8d99a8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 128;
    const y = Math.random() * 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(30,41,59,0.06)';
    ctx.fillRect(x, y, 1, 18 + Math.random() * 24);
  }
  // Subtle recessed door border & horizontal trim line
  ctx.strokeStyle = 'rgba(51, 65, 85, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(3, 3, 122, 250);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMicroBumpTexture() {
  // Shared subtle grayscale relief map for plaster, stone, asphalt, and concrete
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6500; i++) {
    const v = 96 + Math.floor(Math.random() * 64);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  return tex;
}

function createGatePillarTexture() {
  // Architectural stone-clad gate pillar blocks with ashlar horizontal grooves
  const [c, ctx] = makeCanvas(256, 512);
  ctx.fillStyle = '#dfd3b9';
  ctx.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 64) {
    const shade = 216 + ((y / 64) % 2 === 0 ? 6 : -5);
    ctx.fillStyle = `rgb(${shade},${shade - 10},${shade - 28})`;
    ctx.fillRect(2, y + 2, 252, 60);
    ctx.fillStyle = 'rgba(70, 58, 42, 0.25)';
    ctx.fillRect(0, y, 256, 3);
  }
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.04)';
    ctx.fillRect(Math.random() * 256, Math.random() * 512, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGateLeafTexture() {
  // Ornamental wrought-iron & bronze double-gate leaf with vertical bars, lattice & center emblem
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#5c3926';
  ctx.fillRect(0, 0, 512, 512);

  // Inner dark recessed iron backing
  ctx.fillStyle = '#222831';
  ctx.fillRect(22, 22, 468, 468);

  // Vertical bronze/iron pickets
  for (let x = 42; x < 472; x += 30) {
    const grad = ctx.createLinearGradient(x - 4, 0, x + 6, 0);
    grad.addColorStop(0, '#784c33');
    grad.addColorStop(0.5, '#c0875e');
    grad.addColorStop(1, '#5a3622');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 26, 9, 460);
  }

  // Horizontal bronze structural rails
  for (const ry of [24, 150, 340, 468]) {
    ctx.fillStyle = '#9a6544';
    ctx.fillRect(18, ry, 476, 18);
    ctx.fillStyle = '#d49e74';
    ctx.fillRect(18, ry + 2, 476, 4);
  }

  // Lower solid kick-plate panel with decorative bevel
  ctx.fillStyle = '#6f452e';
  ctx.fillRect(24, 358, 464, 110);
  ctx.strokeStyle = '#c48d64';
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 370, 440, 86);

  // Center circular VPP emblem medallion
  ctx.fillStyle = '#1e4b85';
  ctx.beginPath();
  ctx.arc(256, 245, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e0b484';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 32px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VPP', 256, 247);

  // Outer heavy bronze border frame
  ctx.strokeStyle = '#b98057';
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, 494, 494);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createGraniteStepTexture() {
  // Polished warm dark-brown speckled granite steps matching real courtyard stage
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#534139';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4200; i++) {
    const shade = i % 3 === 0 ? '#786258' : i % 3 === 1 ? '#362923' : '#967c70';
    ctx.fillStyle = shade;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  ctx.strokeStyle = 'rgba(20, 14, 12, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createQuasarBackdropTexture() {
  // Cosmic purple-magenta-cyan QUASAR · HACK THE SPACE stage backdrop (matching Image 2)
  const W = 1024;
  const H = 512;
  const [c, ctx] = makeCanvas(W, H);

  const bg = ctx.createRadialGradient(W * 0.5, H * 0.48, 30, W * 0.5, H * 0.5, W * 0.58);
  bg.addColorStop(0, '#f472b6');
  bg.addColorStop(0.24, '#7c3aed');
  bg.addColorStop(0.55, '#4c1d95');
  bg.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle cosmic starfield speckles
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.75)' : 'rgba(186,230,253,0.45)';
    ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
  }

  // Repeated hexagonal Quasar & VPP badge pattern across backdrop (Image 2)
  const cols = 7;
  const rows = 4;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      if (r >= 1 && r <= 2 && col >= 2 && col <= 4) continue; // Keep center clear for hero logo
      const cx = 86 + col * 142 + (r % 2) * 32;
      const cy = 66 + r * 124;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 - Math.PI / 6;
        const px = cx + Math.cos(a) * 32;
        const py = cy + Math.sin(a) * 32;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = col % 2 === 0 ? '#5b21b6' : '#1e3a8a';
      ctx.font = '800 18px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(col % 2 === 0 ? 'Q' : 'VPP', cx, cy + 1);
    }
  }

  // Center Hero Quasar Orbit Emblem & Title
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(W / 2, H * 0.4, 54, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(W / 2, H * 0.4, 86, 26, -0.35, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('QUASAR', W / 2, H * 0.65);
  ctx.fillStyle = '#e0f2fe';
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText('HACK THE SPACE · VPPCOE&VA', W / 2, H * 0.74);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createContactShadowTexture() {
  const [c, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, 'rgba(10, 15, 24, 0.55)');
  grad.addColorStop(0.55, 'rgba(10, 15, 24, 0.24)');
  grad.addColorStop(1, 'rgba(10, 15, 24, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

export function createCampusMaterials() {
  const isBrowser = typeof document !== 'undefined';

  const facadeTex = isBrowser ? createPlasterTexture('#e4d9c0', 'rgba(90,82,66,0.06)', 3, 2) : null;
  const corridorWallTex = isBrowser ? createPlasterTexture('#efe2a6', 'rgba(130,110,60,0.04)', 2, 1) : null;
  const jaliTex = isBrowser ? createJaliTexture() : null;
  const kotaTex = isBrowser ? createKotaTileTexture() : null;
  const windowTex = isBrowser ? createRibbonWindowTexture() : null;
  const purpleCrestTex = isBrowser ? createPurpleCrestTexture() : null;
  const librarySignTex = isBrowser ? createSignTexture('#253175', '#f8fafc', 'LIBRARY', 54) : null;
  const redBannerTex = isBrowser ? createRedBannerTexture() : null;
  const grassTex = isBrowser ? createGrassTexture() : null;
  const asphaltTex = isBrowser ? createAsphaltTexture() : null;
  const soilTex = isBrowser ? createSoilTexture() : null;
  const slabTex = isBrowser ? createConcreteSlabTexture() : null;
  const paverTex = isBrowser ? createPaverGroundTexture() : null;
  const lobbyTileTex = isBrowser ? createGroundLobbyTileTexture() : null;
  const liftShaftTex = isBrowser ? createLiftShaftTexture() : null;
  const brushedSteelTex = isBrowser ? createBrushedSteelTexture() : null;
  const microBumpTex = isBrowser ? createMicroBumpTexture() : null;
  const gatePillarTex = isBrowser ? createGatePillarTexture() : null;
  const gateLeafTex = isBrowser ? createGateLeafTexture() : null;
  const graniteStepTex = isBrowser ? createGraniteStepTexture() : null;
  const quasarBackdropTex = isBrowser ? createQuasarBackdropTexture() : null;
  const contactShadowTex = isBrowser ? createContactShadowTexture() : null;

  return {
    facadeCream: new THREE.MeshStandardMaterial({
      color: '#e5dac2',
      map: facadeTex,
      bumpMap: microBumpTex,
      bumpScale: 0.025,
      roughness: 0.9,
      metalness: 0.03,
    }),
    facadeBand: new THREE.MeshStandardMaterial({
      color: '#d2c5aa',
      bumpMap: microBumpTex,
      bumpScale: 0.018,
      roughness: 0.86,
      metalness: 0.05,
    }),
    mullion: new THREE.MeshStandardMaterial({
      color: '#c2b69d',
      roughness: 0.82,
      metalness: 0.06,
    }),
    chajja: new THREE.MeshStandardMaterial({
      color: '#b8ad96',
      roughness: 0.85,
      metalness: 0.05,
    }),
    slab: new THREE.MeshStandardMaterial({
      color: '#d6dce2',
      map: slabTex,
      bumpMap: microBumpTex,
      bumpScale: 0.02,
      roughness: 0.86,
      metalness: 0.05,
    }),
    paverGround: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: paverTex,
      bumpMap: microBumpTex,
      bumpScale: 0.03,
      roughness: 0.88,
      metalness: 0.04,
    }),
    groundLobbyTile: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: lobbyTileTex,
      roughness: 0.52,
      metalness: 0.08,
    }),
    gatePillarStone: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: gatePillarTex,
      bumpMap: microBumpTex,
      bumpScale: 0.03,
      roughness: 0.84,
      metalness: 0.05,
    }),
    gateBronzeLeaf: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: gateLeafTex,
      roughness: 0.44,
      metalness: 0.52,
      envMapIntensity: 1.15,
    }),
    graniteStage: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: graniteStepTex,
      bumpMap: microBumpTex,
      bumpScale: 0.02,
      roughness: 0.46,
      metalness: 0.14,
    }),
    quasarBackdrop: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: quasarBackdropTex,
      emissive: '#ffffff',
      emissiveMap: quasarBackdropTex,
      emissiveIntensity: 0.24,
      roughness: 0.42,
      metalness: 0.08,
    }),
    quasarLetterFace: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#e0f2fe',
      emissiveIntensity: 0.55,
      roughness: 0.22,
      metalness: 0.12,
    }),
    quasarLetterBody: new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.45,
      metalness: 0.55,
    }),
    contactShadow: new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    }),
    corridorFloor: new THREE.MeshStandardMaterial({
      color: '#cfd3d0',
      map: kotaTex,
      roughness: 0.55,
      metalness: 0.08,
    }),
    corridorWallUpper: new THREE.MeshStandardMaterial({
      color: '#f2e4a5',
      map: corridorWallTex,
      roughness: 0.88,
      metalness: 0.02,
    }),
    corridorDado: new THREE.MeshStandardMaterial({
      color: '#8f7763',
      roughness: 0.72,
      metalness: 0.06,
    }),
    firePipeRed: new THREE.MeshStandardMaterial({
      color: '#b91c1c',
      roughness: 0.42,
      metalness: 0.55,
    }),
    windowGlass: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: windowTex,
      emissive: '#ffd584',
      emissiveMap: windowTex,
      emissiveIntensity: 0.0,
      roughness: 0.14,
      metalness: 0.65,
      envMapIntensity: 1.45,
    }),
    jaliGrille: new THREE.MeshStandardMaterial({
      color: '#e8e2d8',
      map: jaliTex,
      roughness: 0.86,
      metalness: 0.08,
    }),
    louverGrille: new THREE.MeshStandardMaterial({
      color: '#5a564f',
      roughness: 0.72,
      metalness: 0.35,
    }),
    redSignage: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: redBannerTex,
      emissive: '#ffffff',
      emissiveMap: redBannerTex,
      emissiveIntensity: 0.22,
      roughness: 0.42,
      metalness: 0.06,
    }),
    redSignageBacking: new THREE.MeshStandardMaterial({
      color: '#8d141a',
      roughness: 0.55,
      metalness: 0.08,
    }),
    librarySign: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: librarySignTex,
      roughness: 0.45,
      metalness: 0.1,
    }),
    purpleCrest: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: purpleCrestTex,
      roughness: 0.5,
      metalness: 0.08,
    }),
    blueCanopy: new THREE.MeshStandardMaterial({
      color: '#1e60a6',
      roughness: 0.4,
      metalness: 0.4,
    }),
    blueRoofShed: new THREE.MeshStandardMaterial({
      color: '#1f70bd',
      roughness: 0.42,
      metalness: 0.48,
    }),
    stairCore: new THREE.MeshStandardMaterial({
      color: '#d97706',
      roughness: 0.68,
      metalness: 0.12,
    }),
    liftCore: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: liftShaftTex,
      roughness: 0.34,
      metalness: 0.42,
      envMapIntensity: 1.15,
    }),
    liftDoor: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: brushedSteelTex,
      roughness: 0.24,
      metalness: 0.8,
      envMapIntensity: 1.25,
    }),
    liftFrame: new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.45,
      metalness: 0.6,
    }),
    steelStair: new THREE.MeshStandardMaterial({
      color: '#64748b',
      roughness: 0.35,
      metalness: 0.72,
    }),
    turnstileSteel: new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      roughness: 0.25,
      metalness: 0.82,
    }),
    turnstileGlow: new THREE.MeshStandardMaterial({
      color: '#3b82f6',
      emissive: '#2563eb',
      emissiveIntensity: 1.4,
    }),
    acUnit: new THREE.MeshStandardMaterial({
      color: '#e5e7eb',
      roughness: 0.6,
      metalness: 0.25,
    }),
    doorWood: new THREE.MeshStandardMaterial({
      color: '#f1f5f9',
      roughness: 0.58,
      metalness: 0.1,
    }),
    doorWoodFrame: new THREE.MeshStandardMaterial({
      color: '#5a3a22',
      roughness: 0.72,
      metalness: 0.08,
    }),
    chalkboard: new THREE.MeshStandardMaterial({
      color: '#1f4a3a',
      roughness: 0.85,
      metalness: 0.04,
    }),
    roofConcrete: new THREE.MeshStandardMaterial({
      color: '#9ca3aa',
      roughness: 0.92,
      metalness: 0.04,
    }),
    parapet: new THREE.MeshStandardMaterial({
      color: '#ddd3be',
      roughness: 0.86,
      metalness: 0.04,
    }),
    groundSoil: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: soilTex,
      roughness: 0.96,
      metalness: 0.02,
    }),
    lawnGreen: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: grassTex,
      roughness: 0.94,
      metalness: 0.02,
    }),
    asphalt: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: asphaltTex,
      roughness: 0.88,
      metalness: 0.04,
    }),
    foliageDark: new THREE.MeshStandardMaterial({
      color: '#255c2b',
      roughness: 0.84,
      metalness: 0.02,
    }),
    foliageLight: new THREE.MeshStandardMaterial({
      color: '#3f7f31',
      roughness: 0.82,
      metalness: 0.02,
    }),
    palmTrunk: new THREE.MeshStandardMaterial({
      color: '#6b5e50',
      roughness: 0.92,
      metalness: 0.02,
    }),
    trunk: new THREE.MeshStandardMaterial({
      color: '#5e432c',
      roughness: 0.94,
      metalness: 0.02,
    }),
    terracotta: new THREE.MeshStandardMaterial({
      color: '#9c4b30',
      roughness: 0.88,
      metalness: 0.03,
    }),
  };
}

export const ROOM_TYPE_COLORS = {
  Classroom: '#4d73a8',
  Laboratory: '#328d84',
  Studio: '#7357a8',
  Admin: '#b57e38',
  Library: '#22729a',
  Seminar: '#a8425a',
  Workshop: '#50599c',
  Tutorial: '#348090',
  Amenity: '#428759',
  Entrance: '#2575b8',
};

export function disposeMaterials(materials) {
  Object.values(materials).forEach((m) => {
    if (!m) return;
    if (m.map) m.map.dispose();
    if (m.bumpMap) m.bumpMap.dispose();
    if (m.emissiveMap) m.emissiveMap.dispose();
    m.dispose?.();
  });
}
