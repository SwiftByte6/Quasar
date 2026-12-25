import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../..");
const htmlPath = path.join(__dirname, "saas-launch-46s.html");
const outDir = path.join(repoRoot, "video-output");
const previewDir = path.join(outDir, "saas-previews");
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(previewDir, { recursive: true });

const AUDIO_PATH =
  process.env.AUDIO_PATH ||
  path.join(
    os.homedir(),
    "Downloads",
    "ElevenLabs_2026-12-23T13_08_54_Mark - Financial & SaaS_pvc_s50_sim75_v4.mp3"
  );

const MUTE_MP4 = path.join(outDir, "vppcoe-smart-campus-saas-46s-mute.mp4");
const FINAL_MP4 = path.join(outDir, "vppcoe-smart-campus-saas-46s.mp4");

const FPS = 30;
const WIDTH = 1920;
const HEIGHT = 1080;
const DURATION = 46.37;
const TOTAL_FRAMES = Math.round(DURATION * FPS);

const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];
const chromeBin = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!chromeBin) throw new Error("Neither Chrome nor Edge found.");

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
const PORT = 9353;
const userDataDir = path.join(os.tmpdir(), "quwasar-chrome-saas-46s");
fs.rmSync(userDataDir, { recursive: true, force: true });
fs.mkdirSync(userDataDir, { recursive: true });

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

async function waitForJson(url, retries = 40) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error("Chrome CDP did not start");
}

const PREVIEW_TIMES = new Map([
  [Math.round(1.6 * FPS), "01-map.jpg"],
  [Math.round(5.1 * FPS), "02-qr-scan.jpg"],
  [Math.round(9.2 * FPS), "03-route-engine.jpg"],
  [Math.round(13.2 * FPS), "04-2d-voice.jpg"],
  [Math.round(17.5 * FPS), "05-lift-only.jpg"],
  [Math.round(20.2 * FPS), "06-3d-orbit.jpg"],
  [Math.round(22.4 * FPS), "07-3d-floors.jpg"],
  [Math.round(25.5 * FPS), "08-3d-walkthrough.jpg"],
  [Math.round(32.5 * FPS), "09-brand-system.jpg"],
  [Math.round(38.4 * FPS), "10-impact-quad.jpg"],
  [Math.round(44.5 * FPS), "11-final-lockup.jpg"],
]);

async function main() {
  const chrome = spawn(
    chromeBin,
    [
      "--headless=new",
      "--disable-gpu-sandbox",
      "--no-sandbox",
      "--allow-file-access-from-files",
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${userDataDir}`,
      `--window-size=${WIDTH},${HEIGHT}`,
      "--hide-scrollbars",
      "--mute-audio",
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  let cdp = null;
  try {
    const targets = await waitForJson(`http://127.0.0.1:${PORT}/json/list`);
    const pageTarget = targets.find((t) => t.type === "page") || targets[0];
    cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
    await cdp.ready;

    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: WIDTH,
      height: HEIGHT,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const fileUrl = "file:///" + htmlPath.replace(/\\/g, "/");
    console.log("Loading stage:", fileUrl);
    await cdp.send("Page.navigate", { url: fileUrl });
    await new Promise((r) => setTimeout(r, 700));

    const preRes = await cdp.send("Runtime.evaluate", {
      expression: "window.__preloadAllAssets()",
      awaitPromise: true,
      returnByValue: true,
    });
    console.log("Preloaded & decoded assets:", preRes?.result?.value);

    const ff = spawn(
      FFMPEG,
      [
        "-y",
        "-f",
        "image2pipe",
        "-vcodec",
        "mjpeg",
        "-r",
        String(FPS),
        "-i",
        "-",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        "17",
        "-preset",
        "medium",
        "-movflags",
        "+faststart",
        MUTE_MP4,
      ],
      { stdio: ["pipe", "ignore", "pipe"] }
    );

    let ffErr = "";
    ff.stderr.on("data", (d) => (ffErr += d.toString()));

    const started = Date.now();
    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const t = i / FPS;
      await cdp.send("Runtime.evaluate", {
        expression: `window.renderAt(${t.toFixed(4)})`,
      });
      const { data } = await cdp.send("Page.captureScreenshot", {
        format: "jpeg",
        quality: 94,
        optimizeForSpeed: true,
      });
      const buf = Buffer.from(data, "base64");

      const prevName = PREVIEW_TIMES.get(i);
      if (prevName) {
        fs.writeFileSync(path.join(previewDir, prevName), buf);
      }

      const ok = ff.stdin.write(buf);
      if (!ok) await new Promise((r) => ff.stdin.once("drain", r));

      if ((i + 1) % 150 === 0 || i === TOTAL_FRAMES - 1) {
        const elapsed = ((Date.now() - started) / 1000).toFixed(1);
        console.log(`Rendered ${i + 1}/${TOTAL_FRAMES} frames (${elapsed}s)`);
      }
    }

    ff.stdin.end();
    const code = await new Promise((r) => ff.on("close", r));
    if (code !== 0) throw new Error(`ffmpeg exited ${code}: ${ffErr.slice(-500)}`);

    if (fs.existsSync(AUDIO_PATH)) {
      console.log("Muxing ElevenLabs voiceover:", AUDIO_PATH);
      const mux = spawnSync(
        FFMPEG,
        [
          "-y",
          "-i",
          MUTE_MP4,
          "-i",
          AUDIO_PATH,
          "-c:v",
          "copy",
          "-c:a",
          "aac",
          "-b:a",
          "192k",
          "-shortest",
          "-movflags",
          "+faststart",
          FINAL_MP4,
        ],
        { stdio: "inherit" }
      );
      if (mux.status !== 0) throw new Error(`Audio mux failed (${mux.status})`);
      console.log("FINAL VIDEO READY:", FINAL_MP4);
    } else {
      fs.copyFileSync(MUTE_MP4, FINAL_MP4);
      console.log("Audio file not found; copied mute video to:", FINAL_MP4);
    }

    spawnSync(
      FFPROBE,
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration,size:stream=width,height,codec_name,r_frame_rate",
        "-of",
        "default=noprint_wrappers=1",
        FINAL_MP4,
      ],
      { stdio: "inherit" }
    );
  } finally {
    try { cdp?.close(); } catch {}
    try { chrome.kill("SIGKILL"); } catch {}
    await new Promise((r) => setTimeout(r, 400));
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
