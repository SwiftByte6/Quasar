import { spawn } from "node:child_process";
import fs from "node:fs";
import { registerHooks } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../..");

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      let target = path.join(repoRoot, specifier.slice(2));
      if (!path.extname(target)) {
        if (fs.existsSync(target + ".js")) target += ".js";
        else if (fs.existsSync(target + ".json")) target += ".json";
      }
      return { url: pathToFileURL(target).href, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.endsWith(".json")) {
      const source = fs.readFileSync(fileURLToPath(url), "utf8");
      return {
        format: "json",
        source,
        shortCircuit: true,
      };
    }
    return nextLoad(url, context);
  },
});

const { SUB_LOGO_FAMILY } = await import("../../features/campus/data/brandWayfindingSystem.js");
const { getLocationsByFloor, getLocationById, getFloor } = await import(
  "../../features/campus/services/locationService.js"
);
const {
  buildPrimaryLogoSvg,
  buildSignageTemplateSvg,
  buildSubLogoSvg,
} = await import("../../features/campus/utils/signageSvg.js");
const { buildQrMatrix } = await import("../../features/campus/utils/qrMatrix.js");
const assetRoot = path.join(repoRoot, "video-output", "saas-assets");
const screensDir = path.join(assetRoot, "screens");
const svgsDir = path.join(assetRoot, "svgs");
const d3OrbitDir = path.join(assetRoot, "3d", "orbit");
const d3FloorsDir = path.join(assetRoot, "3d", "floors");
const d3InteriorDir = path.join(assetRoot, "3d", "interior");

for (const d of [screensDir, svgsDir, d3OrbitDir, d3FloorsDir, d3InteriorDir]) {
  fs.mkdirSync(d, { recursive: true });
}

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const CDP_PORT = Number(process.env.CDP_PORT || 9351);

const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];
const chromeBin = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!chromeBin) throw new Error("Neither Chrome nor Edge found.");

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve);
      this.ws.addEventListener("error", reject);
    });
    this.ws.addEventListener("message", (evt) => {
      const msg = JSON.parse(String(evt.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    });
  }
  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() {
    this.ws.close();
  }
}

async function waitForUrl(url, retries = 60, delayMs = 250) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json().catch(() => true);
    } catch {}
    await new Promise((r) => setTimeout(r, delayMs));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function exportRealSvgs() {
  console.log("Exporting verified institutional SVGs & QR signage templates...");
  fs.writeFileSync(path.join(svgsDir, "logo-light.svg"), buildPrimaryLogoSvg({ variant: "light" }), "utf8");
  fs.writeFileSync(path.join(svgsDir, "sign-s1-gateway.svg"), buildSignageTemplateSvg("S1"), "utf8");

  const libRoom = getLocationById("room-113");
  fs.writeFileSync(path.join(svgsDir, "sign-s4-library.svg"), buildSignageTemplateSvg("S4", { room: libRoom }), "utf8");

  const f1 = getFloor("floor-1");
  const f1Rooms = getLocationsByFloor("floor-1");
  fs.writeFileSync(
    path.join(svgsDir, "sign-s5-directory.svg"),
    buildSignageTemplateSvg("S5", { floor: f1, floorRooms: f1Rooms }),
    "utf8"
  );

  for (const sub of SUB_LOGO_FAMILY) {
    const code = sub.shortCode.toLowerCase();
    fs.writeFileSync(path.join(svgsDir, `sub-${code}.svg`), buildSubLogoSvg(sub), "utf8");
  }

  const qrMatrix = buildQrMatrix("https://vppcoe.edu.in/scan/tp-main-entrance");
  const n = qrMatrix.length;
  const cells = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (qrMatrix[r][c]) cells.push(`<rect x="${c + 2}" y="${r + 2}" width="1.02" height="1.02" fill="#0F172A"/>`);
    }
  }
  const qrSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + 4} ${n + 4}" shape-rendering="crispEdges"><rect width="${n + 4}" height="${n + 4}" fill="#FFFFFF"/>${cells.join("")}</svg>`;
  fs.writeFileSync(path.join(svgsDir, "qr-main-entrance.svg"), qrSvg, "utf8");
}

async function capturePageScreen(cdp, { route, outPath, width, height, scale = 2, waitMs = 1200, beforeShotJs = null }) {
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: scale,
    mobile: width < 600,
  });

  await cdp.send("Page.navigate", { url: `${BASE_URL}${route}` });
  await new Promise((r) => setTimeout(r, waitMs));

  await cdp.send("Runtime.evaluate", {
    expression: `(() => {
      try {
        localStorage.setItem('vppcoe_welcome_seen', '1');
        sessionStorage.setItem('vppcoe_nav_state_v1', JSON.stringify({
          startLocationId: 'main-entrance',
          startTouchpointId: 'tp-main-entrance',
          startLabel: 'GATE · Main Entrance (A-Wing Porch)',
          startFloorId: 'ground',
          startSource: 'qr',
          startVerified: true,
          recentLocationIds: ['room-113', 'room-216'],
          appEntered: true
        }));
      } catch {}
    })()`,
  });

  if (beforeShotJs) {
    await cdp.send("Runtime.evaluate", { expression: beforeShotJs, awaitPromise: true });
    await new Promise((r) => setTimeout(r, 900));
  }

  const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(outPath, Buffer.from(data, "base64"));
  console.log(`Captured screen: ${path.basename(outPath)} (${width}x${height} @${scale}x)`);
}

async function capture3DFrames(cdp) {
  const W = 1280;
  const H = 720;
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: W,
    height: H,
    deviceScaleFactor: 1,
    mobile: false,
  });

  console.log("Loading /campus?export=1 for clean 3D captures...");
  await cdp.send("Page.navigate", { url: `${BASE_URL}/campus?export=1` });

  let ready = false;
  for (let i = 0; i < 160; i++) {
    const check = await cdp.send("Runtime.evaluate", {
      expression: `(() => ({
        hasApi: Boolean(window.__CINEMATIC_API__),
        hasCanvas: Boolean(document.querySelector('canvas')),
        initializing: document.body?.innerText?.includes('Initializing 3D Campus Environment'),
      }))()`,
      returnByValue: true,
    });
    const v = check?.result?.value;
    if (v?.hasApi && v?.hasCanvas && !v?.initializing) {
      ready = true;
      break;
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  if (!ready) throw new Error("3D Campus scene timed out.");

  await new Promise((r) => setTimeout(r, 2000));
  await cdp.send("Runtime.evaluate", {
    expression: `(() => {
      try { localStorage.setItem('vppcoe_welcome_seen', '1'); } catch {}
      window.__CINEMATIC_API__.setCleanExportMode(true);
    })()`,
  });
  await new Promise((r) => setTimeout(r, 500));

  // 1) Orbit clip: 72 frames (3.0s @ 24fps) — Shot 02 (index 1), progress 0.0 -> 0.25
  console.log("Capturing 3D Orbit clip (72 frames)...");
  for (let i = 0; i < 72; i++) {
    const p = (i / 71) * 0.25;
    await cdp.send("Runtime.evaluate", {
      expression: `new Promise((resolve) => {
        window.__CINEMATIC_API__.seekFrame(1, ${p.toFixed(6)});
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      })`,
      awaitPromise: true,
    });
    const { data } = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 90, optimizeForSpeed: true });
    fs.writeFileSync(path.join(d3OrbitDir, `f_${String(i).padStart(4, "0")}.jpg`), Buffer.from(data, "base64"));
  }

  // 2) Floor Isolation & Exploded Cutaway clip: 60 frames (2.5s @ 24fps)
  console.log("Capturing 3D Individual Floor Isolation & Exploded Cutaway clip (60 frames)...");
  for (let i = 0; i < 60; i++) {
    const tNorm = i / 59;
    let floorPatch = `{ exploded: true, activeFloor: 'all' }`;
    if (i >= 24 && i < 42) floorPatch = `{ exploded: false, activeFloor: 'floor-1' }`;
    else if (i >= 42) floorPatch = `{ exploded: false, activeFloor: 'floor-2' }`;

    // Smooth sweeping cutaway camera from elevated east-south angle
    const ang = -0.35 + tNorm * 0.55;
    const rad = 64 - tNorm * 10;
    const cx = 6 + Math.sin(ang) * rad;
    const cz = 6 + Math.cos(ang) * rad;
    const cy = i < 24 ? 32 - tNorm * 4 : i < 42 ? 22 : 25;
    const ty = i < 24 ? 14 : i < 42 ? 5.5 : 9.1;

    await cdp.send("Runtime.evaluate", {
      expression: `new Promise((resolve) => {
        window.__CINEMATIC_API__.setViewState(${floorPatch});
        window.__CINEMATIC_API__.setCustomCamera([${cx.toFixed(2)}, ${cy.toFixed(2)}, ${cz.toFixed(2)}], [6, ${ty.toFixed(2)}, 2], 42);
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      })`,
      awaitPromise: true,
    });
    const { data } = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 90, optimizeForSpeed: true });
    fs.writeFileSync(path.join(d3FloorsDir, `f_${String(i).padStart(4, "0")}.jpg`), Buffer.from(data, "base64"));
  }

  // Restore unexploded all-floor state before interior walkthrough
  await cdp.send("Runtime.evaluate", {
    expression: `window.__CINEMATIC_API__.setViewState({ exploded: false, activeFloor: 'all' });`,
  });
  await new Promise((r) => setTimeout(r, 300));

  // 3) Interior Entrance -> Corridor Walkthrough clip: 108 frames (4.5s @ 24fps)
  // Shot 05 (index 4, progress 0.0 -> 1.0, 66 frames) + Shot 06 (index 5, progress 0.0 -> 0.25, 42 frames)
  console.log("Capturing 3D Interior Entrance & Corridor Walkthrough clip (108 frames)...");
  for (let i = 0; i < 108; i++) {
    const shotIdx = i < 66 ? 4 : 5;
    const p = i < 66 ? i / 65 : ((i - 66) / 41) * 0.24;
    await cdp.send("Runtime.evaluate", {
      expression: `new Promise((resolve) => {
        window.__CINEMATIC_API__.seekFrame(${shotIdx}, ${p.toFixed(6)});
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      })`,
      awaitPromise: true,
    });
    const { data } = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 90, optimizeForSpeed: true });
    fs.writeFileSync(path.join(d3InteriorDir, `f_${String(i).padStart(4, "0")}.jpg`), Buffer.from(data, "base64"));
  }
}

async function main() {
  exportRealSvgs();
  await waitForUrl(BASE_URL, 30, 300);

  const profileDir = path.join(os.tmpdir(), "quwasar-saas-capture-profile");
  fs.rmSync(profileDir, { recursive: true, force: true });
  fs.mkdirSync(profileDir, { recursive: true });

  const chrome = spawn(
    chromeBin,
    [
      "--headless=new",
      "--disable-gpu-sandbox",
      "--no-sandbox",
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-webgl",
      "--ignore-gpu-blocklist",
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${profileDir}`,
      "--window-size=1280,720",
      "--hide-scrollbars",
      "--mute-audio",
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  let cdp = null;
  try {
    await waitForUrl(`http://127.0.0.1:${CDP_PORT}/json`, 40, 250);
    const targets = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json`)).json();
    const pageTarget = targets.find((t) => t.type === "page") || targets[0];
    cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
    await cdp.ready;
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");

    // Pre-seed storage on origin
    await cdp.send("Page.navigate", { url: `${BASE_URL}/map` });
    await new Promise((r) => setTimeout(r, 800));
    await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        localStorage.setItem('vppcoe_welcome_seen', '1');
        sessionStorage.setItem('vppcoe_nav_state_v1', JSON.stringify({
          startLocationId: 'main-entrance',
          startTouchpointId: 'tp-main-entrance',
          startLabel: 'GATE · Main Entrance (A-Wing Porch)',
          startFloorId: 'ground',
          startSource: 'qr',
          startVerified: true,
          recentLocationIds: ['room-113', 'room-216'],
          appEntered: true
        }));
      })()`,
    });

    // Mobile app screens (390x844 @2x)
    await capturePageScreen(cdp, {
      route: "/map",
      outPath: path.join(screensDir, "map-campus.png"),
      width: 390,
      height: 844,
      scale: 2,
      waitMs: 1400,
    });

    await capturePageScreen(cdp, {
      route: "/scan",
      outPath: path.join(screensDir, "scan-camera.png"),
      width: 390,
      height: 844,
      scale: 2,
      waitMs: 1200,
    });

    await capturePageScreen(cdp, {
      route: "/scan/tp-main-entrance",
      outPath: path.join(screensDir, "scan-verified.png"),
      width: 390,
      height: 844,
      scale: 2,
      waitMs: 1300,
    });

    await capturePageScreen(cdp, {
      route: "/navigate?to=room-113",
      outPath: path.join(screensDir, "navigate-route.png"),
      width: 390,
      height: 844,
      scale: 2,
      waitMs: 1600,
    });

    await capturePageScreen(cdp, {
      route: "/navigate?to=room-216",
      outPath: path.join(screensDir, "navigate-lift.png"),
      width: 390,
      height: 844,
      scale: 2,
      waitMs: 1500,
      beforeShotJs: `new Promise((resolve) => {
        const btns = Array.from(document.querySelectorAll('button'));
        const liftBtn = btns.find((b) => /lift only/i.test(b.textContent || ''));
        if (liftBtn) liftBtn.click();
        setTimeout(resolve, 600);
      })`,
    });

    // Tablet/Desktop screen captures (1280x820 @2x)
    await capturePageScreen(cdp, {
      route: "/plans",
      outPath: path.join(screensDir, "plans-floor1.png"),
      width: 1280,
      height: 820,
      scale: 2,
      waitMs: 1600,
    });

    await capturePageScreen(cdp, {
      route: "/brand-system",
      outPath: path.join(screensDir, "brand-system.png"),
      width: 1280,
      height: 820,
      scale: 2,
      waitMs: 1400,
    });

    // Real 3D WebGL sequences
    await capture3DFrames(cdp);

    console.log("All SaaS video assets captured cleanly!");
  } finally {
    try { cdp?.close(); } catch {}
    try { chrome.kill("SIGKILL"); } catch {}
    await new Promise((r) => setTimeout(r, 400));
    try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch {}
  }
}

main().catch((err) => {
  console.error("ASSET CAPTURE FAILED:", err);
  process.exit(1);
});
