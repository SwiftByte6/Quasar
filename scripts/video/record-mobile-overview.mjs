import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../..");
const outDir = path.join(repoRoot, "video-output");
fs.mkdirSync(outDir, { recursive: true });

const PORT = 3099;
const CDP_PORT = 9341;
const FPS = 24;
const OUT_W = 1920;
const OUT_H = 1080;

const SCREENS = [
  {
    id: "01-home",
    idx: "01 / 08",
    tag: "Welcome & Home",
    title: "Ask where to go.",
    subtitle: "Search any destination, browse popular spots, or launch voice guidance instantly.",
    route: "/",
    dismissSplash: true,
    scrollMax: 340,
    duration: 4.0,
  },
  {
    id: "02-navigate",
    idx: "02 / 08",
    tag: "Guided Voice Navigation",
    title: "Talk to Campus Guide.",
    subtitle: "Natural conversational routing with step-by-step voice and text directions.",
    route: "/navigate",
    scrollMax: 220,
    duration: 3.8,
  },
  {
    id: "03-map",
    idx: "03 / 08",
    tag: "Live 2D Campus Map",
    title: "See every route live.",
    subtitle: "Interactive 2D campus map with category pills, route overlay, and floor control.",
    route: "/map",
    scrollMax: 0,
    duration: 3.8,
  },
  {
    id: "04-plans",
    idx: "04 / 08",
    tag: "Campus Plans",
    title: "Every floor, clear.",
    subtitle: "Architectural floor plans with pan, zoom, room selection, and QR markers.",
    route: "/plans",
    scrollMax: 260,
    duration: 3.8,
  },
  {
    id: "05-campus",
    idx: "05 / 08",
    tag: "3D Digital Twin",
    title: "Explore in 3D.",
    subtitle: "Interactive daylight campus model with corridors, lifts, and floor directory stands.",
    route: "/campus",
    scrollMax: 0,
    waitMs: 2600,
    duration: 4.0,
  },
  {
    id: "06-scan",
    idx: "06 / 08",
    tag: "QR Touchpoints",
    title: "Scan to anchor.",
    subtitle: "Scan physical campus QR signs to lock your starting point indoors.",
    route: "/scan",
    scrollMax: 180,
    duration: 3.4,
  },
  {
    id: "07-brand",
    idx: "07 / 08",
    tag: "Brand & Signage System",
    title: "One unified identity.",
    subtitle: "Cohesive colors, typography, iconography, and signage templates across campus.",
    route: "/brand-system",
    scrollMax: 420,
    duration: 3.8,
  },
  {
    id: "08-more",
    idx: "08 / 08",
    tag: "Accessibility & More",
    title: "Built for everyone.",
    subtitle: "Accessible routing preferences, language controls, QR tools, and installable PWA.",
    route: "/more",
    scrollMax: 260,
    duration: 3.4,
  },
];

const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];
const chromeBin = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!chromeBin) throw new Error("No Chrome/Edge found.");

function findFfmpeg() {
  const winGetBase = path.join(
    process.env.LOCALAPPDATA || "",
    "Microsoft",
    "WinGet",
    "Packages"
  );
  if (fs.existsSync(winGetBase)) {
    for (const dir of fs.readdirSync(winGetBase)) {
      if (dir.startsWith("Gyan.FFmpeg")) {
        const sub = path.join(winGetBase, dir);
        for (const inner of fs.readdirSync(sub)) {
          const bin = path.join(sub, inner, "bin", "ffmpeg.exe");
          if (fs.existsSync(bin)) return bin;
        }
      }
    }
  }
  return "ffmpeg";
}
const FFMPEG = findFfmpeg();

async function waitForUrl(url, retries = 60) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status === 404) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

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

function buildStageHtml(screensData) {
  const json = JSON.stringify(screensData).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1920px; height: 1080px; overflow: hidden;
    background: #F8FAFC;
    font-family: "Segoe UI", "Inter", system-ui, -apple-system, sans-serif;
    color: #0F172A;
    -webkit-font-smoothing: antialiased;
  }
  #stage {
    position: relative; width: 1920px; height: 1080px; overflow: hidden;
    background: linear-gradient(135deg, #F8FAFC 0%, #F5F7FF 55%, #EFF6FF 100%);
  }
  .orb {
    position: absolute; border-radius: 50%; filter: blur(110px); pointer-events: none;
  }
  #orb1 {
    width: 780px; height: 780px; left: -140px; top: -200px;
    background: radial-gradient(circle, rgba(147,197,253,0.42), rgba(219,234,254,0));
  }
  #orb2 {
    width: 720px; height: 720px; right: -100px; bottom: -180px;
    background: radial-gradient(circle, rgba(56,189,248,0.24), rgba(219,234,254,0));
  }
  #grid {
    position: absolute; inset: 0;
    background-image: radial-gradient(rgba(15,23,42,0.05) 1.5px, transparent 1.5px);
    background-size: 48px 48px; opacity: 0.6;
  }
  .content {
    position: absolute; inset: 0; display: flex; align-items: center;
    justify-content: space-between; padding: 0 180px;
  }
  .copy {
    width: 740px; display: flex; flex-direction: column; gap: 22px;
  }
  .chip {
    display: inline-flex; align-items: center; gap: 12px; align-self: flex-start;
    background: #FFFFFF; border: 1.5px solid #BFDBFE; border-radius: 999px;
    padding: 10px 22px; font-size: 20px; font-weight: 700; color: #2563EB;
    letter-spacing: 0.06em; text-transform: uppercase;
    box-shadow: 0 10px 26px rgba(37,99,235,0.08);
  }
  .title {
    font-size: 86px; font-weight: 700; letter-spacing: -0.04em; line-height: 1.04; color: #0F172A;
  }
  .subtitle {
    font-size: 32px; line-height: 1.45; color: #475569; font-weight: 500; max-width: 660px;
  }
  .route-pill {
    display: inline-flex; align-self: flex-start; margin-top: 8px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 22px; font-weight: 600; color: #2563EB;
    background: #EFF6FF; border: 1px solid #BFDBFE; border-radius: 12px;
    padding: 8px 18px;
  }
  .progress-wrap {
    margin-top: 28px; display: flex; gap: 10px; align-items: center;
  }
  .dot {
    height: 8px; border-radius: 99px; background: #CBD5E1; transition: none;
  }
  /* Matte light-silver iPhone mockup */
  .device-wrap {
    position: relative; width: 422px; height: 876px;
    display: flex; align-items: center; justify-content: center;
  }
  .device {
    width: 416px; height: 870px;
    border-radius: 60px;
    background: linear-gradient(145deg, #FFFFFF 0%, #E2E8F0 100%);
    padding: 13px;
    box-shadow: 0 46px 100px rgba(37,99,235,0.16), 0 18px 40px rgba(15,23,42,0.10), inset 0 0 0 2px rgba(255,255,255,0.9);
    position: relative;
  }
  .screen {
    width: 100%; height: 100%; border-radius: 48px; overflow: hidden;
    background: #FFFFFF; position: relative;
    border: 1px solid rgba(15,23,42,0.06);
  }
  .screen img {
    position: absolute; left: 0; top: 0; width: 100%; height: auto; display: block;
    transform-origin: top center;
  }
  .island {
    position: absolute; top: 12px; left: 50%; transform: translateX(-50%);
    width: 112px; height: 30px; border-radius: 99px;
    background: #0F172A; z-index: 20;
  }
  .brand-top {
    position: absolute; top: 42px; left: 64px; display: flex; align-items: center; gap: 14px;
    font-size: 20px; font-weight: 700; color: #0F172A; letter-spacing: -0.01em;
  }
  .brand-badge {
    width: 34px; height: 34px; border-radius: 10px;
    background: linear-gradient(135deg, #2563EB, #38BDF8);
    display: flex; align-items: center; justify-content: center;
  }
  .time-top {
    position: absolute; top: 48px; right: 64px;
    font-size: 18px; font-weight: 600; color: #64748B; font-variant-numeric: tabular-nums;
  }
</style>
</head>
<body>
<div id="stage">
  <div id="orb1" class="orb"></div>
  <div id="orb2" class="orb"></div>
  <div id="grid"></div>
  <div class="brand-top">
    <div class="brand-badge">
      <svg width="20" height="20" viewBox="0 0 64 64" fill="none">
        <path d="M32 10C21.5 10 13 18.5 13 29C13 42.6 32 56 32 56C32 56 51 42.6 51 29C51 18.5 42.5 10 32 10Z" fill="white"/>
        <circle cx="32" cy="28" r="7.5" fill="#2563EB"/>
      </svg>
    </div>
    <span>VPPCOE&amp;VA Smart Campus Navigator</span>
  </div>
  <div class="time-top" id="time-top"></div>
  <div class="content" id="content">
    <div class="copy" id="copy-box">
      <div class="chip"><span id="sc-idx"></span><span style="opacity:0.4;">·</span><span id="sc-tag"></span></div>
      <div class="title" id="sc-title"></div>
      <div class="subtitle" id="sc-sub"></div>
      <div class="route-pill" id="sc-route"></div>
      <div class="progress-wrap" id="sc-dots"></div>
    </div>
    <div class="device-wrap" id="dev-box">
      <div class="device">
        <div class="screen">
          <div class="island"></div>
          <img id="sc-img" src="" />
        </div>
      </div>
    </div>
  </div>
</div>
<script>
const SCREENS = ${json};
const TOTAL = SCREENS.reduce((s, x) => s + x.duration, 0);
const clamp = (v, a=0, b=1) => Math.max(a, Math.min(b, v));
const prog = (t, s, e) => clamp((t - s) / Math.max(0.0001, e - s));
const eo = (x) => x >= 1 ? 1 : 1 - Math.pow(1 - x, 3.6);
const lerp = (a, b, t) => a + (b - a) * t;
const copyEl = document.getElementById("copy-box");
const devEl = document.getElementById("dev-box");
const imgEl = document.getElementById("sc-img");
let lastIdx = -1;
let lastSrc = "";

function fmt(t) {
  const m = Math.floor(t / 60);
  const s = (t % 60).toFixed(1).padStart(4, "0");
  return String(m).padStart(2, "0") + ":" + s;
}

window.TOTAL_DURATION = TOTAL;
window.renderAt = function(t) {
  document.getElementById("orb1").style.transform = \`translate(\${Math.sin(t*0.22)*55}px, \${Math.cos(t*0.18)*35}px)\`;
  document.getElementById("orb2").style.transform = \`translate(\${Math.cos(t*0.2)*50}px, \${Math.sin(t*0.17)*40}px)\`;
  document.getElementById("time-top").textContent = fmt(t) + " / " + fmt(TOTAL);

  let acc = 0;
  let active = SCREENS[0];
  let idx = 0;
  let lt = 0;
  for (let i = 0; i < SCREENS.length; i++) {
    const sc = SCREENS[i];
    if (t >= acc && t < acc + sc.duration) {
      active = sc; idx = i; lt = t - acc; break;
    }
    acc += sc.duration;
    if (i === SCREENS.length - 1) {
      active = sc; idx = i; lt = sc.duration;
    }
  }

  if (idx !== lastIdx) {
    lastIdx = idx;
    document.getElementById("sc-idx").textContent = active.idx;
    document.getElementById("sc-tag").textContent = active.tag;
    document.getElementById("sc-title").textContent = active.title;
    document.getElementById("sc-sub").textContent = active.subtitle;
    document.getElementById("sc-route").textContent = active.route;
    document.getElementById("sc-dots").innerHTML = SCREENS.map((_, i) => {
      const w = i === idx ? 42 : 12;
      const bg = i === idx ? "#2563EB" : (i < idx ? "#93C5FD" : "#CBD5E1");
      return \`<div class="dot" style="width:\${w}px;background:\${bg};"></div>\`;
    }).join("");
  }

  const nextSrc = active.imgScrolled && lt > 1.35 ? active.imgScrolled : active.img;
  if (nextSrc !== lastSrc) {
    lastSrc = nextSrc;
    imgEl.src = nextSrc;
  }

  const enter = eo(prog(lt, 0, 0.48));
  const exit = lt > active.duration - 0.35 ? 1 - prog(lt, active.duration - 0.35, active.duration) : 1;
  const alpha = enter * exit;
  const copyY = lerp(28, 0, enter);
  const phoneY = lerp(42, 0, enter);
  const phoneScale = lerp(0.95, 1.0, enter) * lerp(1.0, 1.015, prog(lt, 0, active.duration));

  copyEl.style.opacity = alpha;
  copyEl.style.transform = \`translateY(\${copyY}px)\`;
  devEl.style.opacity = alpha;
  devEl.style.transform = \`translateY(\${phoneY}px) scale(\${phoneScale})\`;
};
window.renderAt(0);
</script>
</body>
</html>`;
}

async function runEncode(framesDir, outMp4) {
  return new Promise((resolve, reject) => {
    const ff = spawn(
      FFMPEG,
      [
        "-y",
        "-framerate",
        String(FPS),
        "-i",
        path.join(framesDir, "f_%04d.jpg"),
        "-an",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        "18",
        "-preset",
        "medium",
        "-movflags",
        "+faststart",
        outMp4,
      ],
      { stdio: ["ignore", "ignore", "pipe"] }
    );
    let err = "";
    ff.stderr.on("data", (d) => (err += d.toString()));
    ff.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exit ${code}: ${err.slice(-500)}`));
    });
  });
}

async function main() {
  const userDataDir = path.join(outDir, ".chrome-mobile-profile");
  const capturesDir = path.join(outDir, ".mobile-captures");
  const framesDir = path.join(outDir, ".mobile-frames");
  fs.rmSync(capturesDir, { recursive: true, force: true });
  fs.rmSync(framesDir, { recursive: true, force: true });
  fs.mkdirSync(userDataDir, { recursive: true });
  fs.mkdirSync(capturesDir, { recursive: true });
  fs.mkdirSync(framesDir, { recursive: true });

  const nextServer = spawn(
    process.execPath,
    [
      path.join(repoRoot, "node_modules", "next", "dist", "bin", "next"),
      "start",
      "-p",
      String(PORT),
    ],
    { cwd: repoRoot, stdio: ["ignore", "pipe", "pipe"] }
  );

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
      `--user-data-dir=${userDataDir}`,
      "--hide-scrollbars",
      "--mute-audio",
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  try {
    console.log("Waiting for Next.js production server...");
    await waitForUrl(`http://127.0.0.1:${PORT}/`);
    console.log("Server ready. Waiting for Chrome CDP...");
    await waitForUrl(`http://127.0.0.1:${CDP_PORT}/json`);

    const targets = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json`)).json();
    const pageTarget = targets.find((t) => t.type === "page") || targets[0];
    const cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
    await cdp.ready;

    await cdp.send("Page.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });

    const capturedData = [];

    for (const sc of SCREENS) {
      const url = `http://127.0.0.1:${PORT}${sc.route}`;
      console.log(`Capturing ${sc.id} (${url})...`);
      await cdp.send("Page.navigate", { url });
      await new Promise((r) => setTimeout(r, sc.waitMs || 1200));

      if (sc.dismissSplash) {
        await cdp.send("Runtime.evaluate", {
          expression: `(() => {
            const btns = Array.from(document.querySelectorAll('button, a'));
            const enter = btns.find(el => /enter|get started|explore|start/i.test(el.textContent || ''));
            if (enter) enter.click();
            try { localStorage.setItem('vppcoe_welcome_seen', '1'); } catch {}
          })()`,
        });
        await new Promise((r) => setTimeout(r, 900));
      }

      const shot1 = await cdp.send("Page.captureScreenshot", {
        format: "jpeg",
        quality: 92,
      });
      const img1Path = path.join(capturesDir, `${sc.id}.jpg`);
      fs.writeFileSync(img1Path, Buffer.from(shot1.data, "base64"));

      let img2DataUrl = null;
      if (sc.scrollMax > 0) {
        await cdp.send("Runtime.evaluate", {
          expression: `window.scrollTo({ top: ${sc.scrollMax}, behavior: 'instant' })`,
        });
        await new Promise((r) => setTimeout(r, 450));
        const shot2 = await cdp.send("Page.captureScreenshot", {
          format: "jpeg",
          quality: 92,
        });
        const img2Path = path.join(capturesDir, `${sc.id}-scrolled.jpg`);
        fs.writeFileSync(img2Path, Buffer.from(shot2.data, "base64"));
        img2DataUrl = "data:image/jpeg;base64," + shot2.data;
      }

      capturedData.push({
        ...sc,
        img: `./${sc.id}.jpg`,
        imgScrolled: img2DataUrl ? `./${sc.id}-scrolled.jpg` : null,
        extraHeight: 0,
      });
    }

    // Build and render the 1920x1080 Light-Mode Mobile Mockup stage
    const stageHtmlPath = path.join(capturesDir, "stage.html");
    fs.writeFileSync(stageHtmlPath, buildStageHtml(capturedData), "utf8");

    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: OUT_W,
      height: OUT_H,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp.send("Page.navigate", {
      url: "file:///" + stageHtmlPath.replace(/\\/g, "/"),
    });
    await new Promise((r) => setTimeout(r, 600));

    const renderedStills = [];
    for (let i = 0; i < capturedData.length; i++) {
      const sc = capturedData[i];
      await cdp.send("Runtime.evaluate", {
        expression: `(() => {
          document.getElementById("orb1").style.transform = "translate(${Math.sin(i * 0.7) * 50}px, ${Math.cos(i * 0.6) * 35}px)";
          document.getElementById("orb2").style.transform = "translate(${Math.cos(i * 0.5) * 45}px, ${Math.sin(i * 0.7) * 35}px)";
          document.getElementById("time-top").textContent = "${sc.idx}";
          document.getElementById("sc-idx").textContent = "${sc.idx}";
          document.getElementById("sc-tag").textContent = ${JSON.stringify(sc.tag)};
          document.getElementById("sc-title").textContent = ${JSON.stringify(sc.title)};
          document.getElementById("sc-sub").textContent = ${JSON.stringify(sc.subtitle)};
          document.getElementById("sc-route").textContent = ${JSON.stringify(sc.route)};
          document.getElementById("sc-dots").innerHTML = ${JSON.stringify(
            SCREENS.map((_, j) => {
              const w = j === i ? 42 : 12;
              const bg = j === i ? "#2563EB" : j < i ? "#93C5FD" : "#CBD5E1";
              return `<div class="dot" style="width:${w}px;background:${bg};"></div>`;
            }).join("")
          )};
          document.getElementById("sc-img").src = ${JSON.stringify(sc.img)};
          copyEl.style.opacity = 1;
          copyEl.style.transform = "translateY(0px)";
          devEl.style.opacity = 1;
          devEl.style.transform = "translateY(0px) scale(1)";
        })()`,
      });
      await new Promise((r) => setTimeout(r, 120));
      const { data } = await cdp.send("Page.captureScreenshot", {
        format: "jpeg",
        quality: 94,
      });
      const stillPath = path.join(framesDir, `card_${String(i).padStart(2, "0")}.jpg`);
      fs.writeFileSync(stillPath, Buffer.from(data, "base64"));
      renderedStills.push({ path: stillPath, duration: sc.duration, id: sc.id });
    }

    // Encode silky crossfaded 1080p MP4 with FFmpeg (takes ~5 seconds!)
    console.log(`Encoding ${renderedStills.length} mobile mockup cards via FFmpeg xfade...`);
    const outMp4 = path.join(outDir, "mobile-app-overview-mockup.mp4");
    const fadeDur = 0.45;
    const args = ["-y"];
    for (const s of renderedStills) {
      args.push("-loop", "1", "-t", String(s.duration), "-i", s.path);
    }
    const filterParts = [];
    let prev = "[0:v]";
    let offset = 0;
    for (let i = 1; i < renderedStills.length; i++) {
      offset += renderedStills[i - 1].duration - fadeDur;
      const out = i === renderedStills.length - 1 ? "[vout]" : `[v${i}]`;
      filterParts.push(
        `${prev}[${i}:v]xfade=transition=fade:duration=${fadeDur}:offset=${offset.toFixed(2)}${out}`
      );
      prev = out;
    }
    args.push(
      "-filter_complex",
      filterParts.join(";"),
      "-map",
      "[vout]",
      "-an",
      "-r",
      String(FPS),
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      "18",
      "-preset",
      "medium",
      "-movflags",
      "+faststart",
      outMp4
    );
    await new Promise((resolve, reject) => {
      const ff = spawn(FFMPEG, args, { stdio: ["ignore", "ignore", "pipe"] });
      let err = "";
      ff.stderr.on("data", (d) => (err += d.toString()));
      ff.on("close", (code) => {
        if (code === 0) resolve();
        else reject(new Error(`ffmpeg xfade exit ${code}: ${err.slice(-500)}`));
      });
    });
    console.log(`Saved ${outMp4}`);

    cdp.close();
  } finally {
    nextServer.kill("SIGKILL");
    chrome.kill("SIGKILL");
    await new Promise((r) => setTimeout(r, 500));
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
    try { fs.rmSync(capturesDir, { recursive: true, force: true }); } catch {}
    try { fs.rmSync(framesDir, { recursive: true, force: true }); } catch {}
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
