import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../..");
const outDir = path.join(repoRoot, "video-output");
const clipsDir = path.join(outDir, "clips");
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(clipsDir, { recursive: true });

const TARGET_URL = process.env.CAMPUS_URL || "http://localhost:3000/campus?export=1";
const CDP_PORT = Number(process.env.CDP_PORT || 9347);
const FPS = Number(process.env.FPS || 24);
const WIDTH = Number(process.env.WIDTH || 1280);
const HEIGHT = Number(process.env.HEIGHT || 720);
const OUT_FILE = path.join(outDir, "vppcoe-campus-cinematic-film.mp4");
const FRAMES_DIR = path.join(os.tmpdir(), "quwasar-frames-campus-film");
const PROFILE_DIR = path.join(os.tmpdir(), "quwasar-chrome-profile-campus-film");

const SHOT_FILTER = process.env.SHOT_FILTER
  ? new Set(
      process.env.SHOT_FILTER.split(",")
        .map((x) => Number(x.trim()))
        .filter((n) => Number.isFinite(n) && n >= 1)
    )
  : null;
const SKIP_STITCH = process.env.SKIP_STITCH === "1";
const RESUME_CLIPS = process.env.RESUME === "1";
const SAVE_PREVIEW_STILLS = process.env.SAVE_STILLS === "1";

const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];
const chromeBin = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!chromeBin) {
  throw new Error("Neither Chrome nor Edge found on this system.");
}

function findTool(exeName) {
  const localAppData = process.env.LOCALAPPDATA || "";
  const winGetLink = path.join(localAppData, "Microsoft", "WinGet", "Links", exeName);
  if (fs.existsSync(winGetLink)) return winGetLink;

  const winGetPackages = path.join(localAppData, "Microsoft", "WinGet", "Packages");
  if (fs.existsSync(winGetPackages)) {
    for (const dir of fs.readdirSync(winGetPackages)) {
      if (dir.startsWith("Gyan.FFmpeg")) {
        const sub = path.join(winGetPackages, dir);
        for (const inner of fs.readdirSync(sub)) {
          const bin = path.join(sub, inner, "bin", exeName);
          if (fs.existsSync(bin)) return bin;
        }
      }
    }
  }
  return exeName.replace(/\.exe$/i, "");
}

const FFMPEG = findTool("ffmpeg.exe");
const FFPROBE = findTool("ffprobe.exe");

function slugify(str) {
  return String(str || "shot")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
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

async function waitForUrl(url, retries = 80, delayMs = 400) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json().catch(() => true);
    } catch {}
    await new Promise((r) => setTimeout(r, delayMs));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function encodeClipWithFfmpeg(clipFramesDir, outClipPath) {
  const args = [
    "-y",
    "-framerate",
    String(FPS),
    "-i",
    path.join(clipFramesDir, "frame-%05d.jpg"),
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "18",
    "-preset",
    "fast",
    "-movflags",
    "+faststart",
    outClipPath,
  ];
  const res = spawnSync(FFMPEG, args, { stdio: "inherit" });
  if (res.status !== 0) {
    throw new Error(`FFmpeg clip encode failed with exit code ${res.status}`);
  }
}

function stitchClipsWithFfmpeg(clipPaths, finalOutPath) {
  const listPath = path.join(clipsDir, "concat-list.txt");
  const listContent = clipPaths
    .map((p) => `file '${p.replace(/\\/g, "/").replace(/'/g, "'\\''")}'`)
    .join("\n");
  fs.writeFileSync(listPath, listContent, "utf8");

  console.log(`Stitching ${clipPaths.length} clips into ${finalOutPath}...`);
  const res = spawnSync(
    FFMPEG,
    [
      "-y",
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      listPath,
      "-c",
      "copy",
      "-movflags",
      "+faststart",
      finalOutPath,
    ],
    { stdio: "inherit" }
  );
  if (res.status !== 0) {
    throw new Error(`FFmpeg concat failed with exit code ${res.status}`);
  }
}

async function main() {
  console.log("Browser:", chromeBin);
  console.log("FFmpeg:", FFMPEG);
  console.log("Target:", TARGET_URL);

  await waitForUrl(TARGET_URL, 30, 1000);

  fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
  fs.mkdirSync(FRAMES_DIR, { recursive: true });
  try {
    fs.rmSync(PROFILE_DIR, { recursive: true, force: true });
  } catch {}
  fs.mkdirSync(PROFILE_DIR, { recursive: true });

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
      `--user-data-dir=${PROFILE_DIR}`,
      `--window-size=${WIDTH},${HEIGHT}`,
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
    cdp.ws.addEventListener("message", (evt) => {
      try {
        const msg = JSON.parse(String(evt.data));
        if (msg.method === "Runtime.exceptionThrown") {
          console.error(
            "[PAGE EXCEPTION]",
            JSON.stringify(msg.params?.exceptionDetails?.text || msg.params)
          );
        } else if (msg.method === "Runtime.consoleAPICalled" && msg.params?.type === "error") {
          console.error(
            "[PAGE CONSOLE ERR]",
            msg.params.args?.map((a) => a.value || a.description).join(" ")
          );
        }
      } catch {}
    });

    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: WIDTH,
      height: HEIGHT,
      deviceScaleFactor: 1,
      mobile: false,
    });

    console.log("Navigating to 3D campus viewer...");
    await cdp.send("Page.navigate", { url: TARGET_URL });

    let ready = false;
    for (let i = 0; i < 180; i++) {
      const check = await cdp.send("Runtime.evaluate", {
        expression: `(() => {
          const hasApi = Boolean(window.__CINEMATIC_API__);
          const hasCanvas = Boolean(document.querySelector('canvas'));
          const initializing = document.body?.innerText?.includes('Initializing 3D Campus Environment');
          const webglErr = document.body?.innerText?.includes('3D View Unavailable');
          return { hasApi, hasCanvas, initializing, webglErr };
        })()`,
        returnByValue: true,
      });
      const val = check?.result?.value;
      if (val?.webglErr) {
        throw new Error("WebGL failed to initialize in headless Chrome (3D View Unavailable shown).");
      }
      if (val?.hasApi && val?.hasCanvas && !val?.initializing) {
        ready = true;
        break;
      }
      if (i % 10 === 0) {
        console.log(`Waiting for scene (${i * 0.5}s):`, JSON.stringify(val));
      }
      await new Promise((r) => setTimeout(r, 500));
    }
    if (!ready) {
      throw new Error("Timed out waiting for 3D campus viewer and __CINEMATIC_API__.");
    }

    // Settle procedural textures & cloud shaders cleanly
    await new Promise((r) => setTimeout(r, 2500));

    await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        try { localStorage.setItem('vppcoe_welcome_seen', '1'); } catch {}
        window.__CINEMATIC_API__.setCleanExportMode(true);
      })()`,
    });
    await new Promise((r) => setTimeout(r, 500));

    const shotsRes = await cdp.send("Runtime.evaluate", {
      expression: `window.__CINEMATIC_API__.getShots()`,
      returnByValue: true,
    });
    const shots = shotsRes?.result?.value || [];
    if (!shots.length) throw new Error("No cinematic shots found.");

    const clipPaths = [];

    for (let sIdx = 0; sIdx < shots.length; sIdx++) {
      const sh = shots[sIdx];
      const shotNum = sIdx + 1;
      const clipName = `shot-${String(shotNum).padStart(2, "0")}-${slugify(sh.title)}.mp4`;
      const clipPath = path.join(clipsDir, clipName);
      clipPaths.push(clipPath);

      if (SHOT_FILTER && !SHOT_FILTER.has(shotNum)) {
        continue;
      }
      if (RESUME_CLIPS && fs.existsSync(clipPath) && fs.statSync(clipPath).size > 50_000) {
        console.log(`[Clip ${shotNum}/${shots.length}] Skipping existing ${clipName}`);
        continue;
      }

      const shotFrames = Math.max(1, Math.round(sh.effectiveDuration * FPS));
      const clipFramesDir = path.join(FRAMES_DIR, `shot-${String(shotNum).padStart(2, "0")}`);
      fs.rmSync(clipFramesDir, { recursive: true, force: true });
      fs.mkdirSync(clipFramesDir, { recursive: true });

      const shotStart = Date.now();
      console.log(
        `[Clip ${shotNum}/${shots.length}] ${sh.title} (${sh.lightingPreset}, ${sh.effectiveDuration.toFixed(1)}s, ${shotFrames} frames)`
      );

      for (let f = 0; f < shotFrames; f++) {
        const p = shotFrames <= 1 ? 0 : f / (shotFrames - 1);
        await cdp.send("Runtime.evaluate", {
          expression: `new Promise((resolve) => {
            window.__CINEMATIC_API__.seekFrame(${sIdx}, ${p.toFixed(6)});
            requestAnimationFrame(() => requestAnimationFrame(resolve));
          })`,
          awaitPromise: true,
        });

        const shot = await cdp.send("Page.captureScreenshot", {
          format: "jpeg",
          quality: 90,
          optimizeForSpeed: true,
        });

        const frameNum = f + 1;
        const fname = `frame-${String(frameNum).padStart(5, "0")}.jpg`;
        const buf = Buffer.from(shot.data, "base64");
        fs.writeFileSync(path.join(clipFramesDir, fname), buf);

        if (SAVE_PREVIEW_STILLS && f === Math.floor(shotFrames / 2)) {
          fs.writeFileSync(
            path.join(clipsDir, `preview-shot-${String(shotNum).padStart(2, "0")}.jpg`),
            buf
          );
        }

        if (frameNum % 60 === 0 || frameNum === shotFrames) {
          const elapsed = (Date.now() - shotStart) / 1000;
          const rate = frameNum / Math.max(0.1, elapsed);
          console.log(
            `  Clip ${shotNum}: ${frameNum}/${shotFrames} frames (${rate.toFixed(1)} fr/s)`
          );
        }
      }

      encodeClipWithFfmpeg(clipFramesDir, clipPath);
      fs.rmSync(clipFramesDir, { recursive: true, force: true });

      const clipMb = (fs.statSync(clipPath).size / (1024 * 1024)).toFixed(2);
      console.log(
        `  Saved ${clipName} (${clipMb} MB) in ${((Date.now() - shotStart) / 1000).toFixed(1)}s`
      );
    }

    const allClipsExist = clipPaths.every((p) => fs.existsSync(p));
    if (!SKIP_STITCH && !SHOT_FILTER && allClipsExist) {
      stitchClipsWithFfmpeg(clipPaths, OUT_FILE);
      const stats = fs.statSync(OUT_FILE);
      console.log(
        `DONE FULL FILM! ${OUT_FILE} (${(stats.size / (1024 * 1024)).toFixed(2)} MB)`
      );
      spawnSync(
        FFPROBE,
        [
          "-v",
          "error",
          "-show_entries",
          "format=duration,size,bit_rate:stream=width,height,r_frame_rate,codec_name",
          "-of",
          "default=noprint_wrappers=1",
          OUT_FILE,
        ],
        { stdio: "inherit" }
      );
    }
  } catch (err) {
    console.error("INNER EXPORT ERROR:", err);
    throw err;
  } finally {
    try {
      cdp?.close();
    } catch {}
    try {
      chrome.kill("SIGKILL");
    } catch {}
    await new Promise((r) => setTimeout(r, 800));
    try {
      fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
    } catch {}
    try {
      fs.rmSync(PROFILE_DIR, { recursive: true, force: true });
    } catch {}
  }
}

main().catch((err) => {
  console.error("EXPORT FAILED:", err);
  process.exit(1);
});
