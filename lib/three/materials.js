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

export function createCampusMaterials() {
  const isBrowser = typeof document !== 'undefined';

  const facadeTex = isBrowser ? createPlasterTexture('#e4d9c0', 'rgba(90,82,66,0.06)', 3, 2) : null;
  const corridorWallTex = isBrowser ? createPlasterTexture('#efe2a6', 'rgba(130,110,60,0.04)', 2, 1) : null;
  const jaliTex = isBrowser ? createJaliTexture() : null;
  const kotaTex = isBrowser ? createKotaTileTexture() : null;
  const windowTex = isBrowser ? createRibbonWindowTexture() : null;
  const purpleCrestTex = isBrowser ? createPurpleCrestTexture() : null;
  const librarySignTex = isBrowser ? createSignTexture('#253175', '#f8fafc', 'LIBRARY', 54) : null;
  const redBannerTex = isBrowser ? createSignTexture('#8d171c', '#ffffff', "VASANTDADA PATIL PRATISHTHAN'S COLLEGE OF ENGINEERING", 18) : null;
  const grassTex = isBrowser ? createGrassTexture() : null;
  const asphaltTex = isBrowser ? createAsphaltTexture() : null;
  const soilTex = isBrowser ? createSoilTexture() : null;

  return {
    facadeCream: new THREE.MeshStandardMaterial({
      color: '#e5dac2',
      map: facadeTex,
      roughness: 0.9,
      metalness: 0.03,
    }),
    facadeBand: new THREE.MeshStandardMaterial({
      color: '#d2c5aa',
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
      color: '#c9cfd6',
      roughness: 0.9,
      metalness: 0.04,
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
      roughness: 0.22,
      metalness: 0.52,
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
      color: '#9e1c20',
      map: redBannerTex,
      roughness: 0.48,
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
      color: '#0284c7',
      roughness: 0.4,
      metalness: 0.45,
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
    m.dispose?.();
  });
}
