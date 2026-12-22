import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../..");
const htmlPath = path.join(__dirname, "launch-video.html");
const outDir = path.join(repoRoot, "video-output");
fs.mkdirSync(outDir, { recursive: true });

const FPS = 24; // smooth & fast for crisp 1080p motion graphics
const WIDTH = 1920;
const HEIGHT = 1080;

const PHASES = [
  { id: "phase-1-hook-reveal", start: 0, end: 13 },
  { id: "phase-2-voice-guide", start: 13, end: 25 },
  { id: "phase-3-live-map", start: 25, end: 37 },
  { id: "phase-4-qr-plans-3d", start: 37, end: 49 },
  { id: "phase-5-platform-outro", start: 49, end: 60 },
];

const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];
const chromeBin = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!chromeBin) {
  throw new Error("Neither Chrome nor Edge found on this system.");
}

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
console.log("Browser:", chromeBin);
console.log("FFmpeg:", FFMPEG);

const PORT = 9337;
const userDataDir = path.join(outDir, ".chrome-profile");
fs.mkdirSync(userDataDir, { recursive: true });

const chrome = spawn(
  chromeBin,
  [
    "--headless=new",
    "--disable-gpu-sandbox",
    "--no-sandbox",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${userDataDir}`,
    `--window-size=${WIDTH},${HEIGHT}`,
    "--hide-scrollbars",
    "--mute-audio",
    "about:blank",
  ],
  { stdio: "ignore" }
);

async function waitForJson(url, retries = 40) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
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

function runFfmpegEncode(framesDir, outMp4) {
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
      else reject(new Error(`ffmpeg exited ${code}: ${err.slice(-500)}`));
    });
  });
}

function runConcat(mp4Paths, outMp4) {
  const listFile = path.join(outDir, "concat-list.txt");
  fs.writeFileSync(
    listFile,
    mp4Paths.map((p) => `file '${p.replace(/\\/g, "/")}'`).join("\n"),
    "utf8"
  );
  return new Promise((resolve, reject) => {
    const ff = spawn(
      FFMPEG,
      ["-y", "-f", "concat", "-safe", "0", "-i", listFile, "-c", "copy", outMp4],
      { stdio: ["ignore", "ignore", "pipe"] }
    );
    let err = "";
    ff.stderr.on("data", (d) => (err += d.toString()));
    ff.on("close", (code) => {
      fs.rmSync(listFile, { force: true });
      if (code === 0) resolve();
      else reject(new Error(`concat exited ${code}: ${err.slice(-500)}`));
    });
  });
}

async function main() {
  try {
    const targets = await waitForJson(`http://127.0.0.1:${PORT}/json`);
    const pageTarget = targets.find((t) => t.type === "page") || targets[0];
    const cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
    await cdp.ready;

    await cdp.send("Page.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: WIDTH,
      height: HEIGHT,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const fileUrl = "file:///" + htmlPath.replace(/\\/g, "/");
    await cdp.send("Page.navigate", { url: fileUrl });
    await new Promise((r) => setTimeout(r, 600));

    const onlyPhase = process.argv[2] || null;
    const targetPhases = onlyPhase ? PHASES.filter((p) => p.id === onlyPhase) : PHASES;
    if (targetPhases.length === 0) {
      throw new Error(`Unknown phase id: ${onlyPhase}`);
    }

    const renderedMp4s = [];

    for (const phase of targetPhases) {
      const framesDir = path.join(outDir, `.frames-${phase.id}`);
      fs.rmSync(framesDir, { recursive: true, force: true });
      fs.mkdirSync(framesDir, { recursive: true });

      const totalFrames = Math.round((phase.end - phase.start) * FPS);
      console.log(`Rendering ${phase.id} (${totalFrames} frames)...`);

      for (let i = 0; i < totalFrames; i++) {
        const t = phase.start + i / FPS;
        await cdp.send("Runtime.evaluate", {
          expression: `window.renderAt(${t.toFixed(4)})`,
        });
        const { data } = await cdp.send("Page.captureScreenshot", {
          format: "jpeg",
          quality: 94,
          optimizeForSpeed: true,
        });
        const fileName = `f_${String(i).padStart(4, "0")}.jpg`;
        fs.writeFileSync(path.join(framesDir, fileName), Buffer.from(data, "base64"));
      }

      const outMp4 = path.join(outDir, `${phase.id}.mp4`);
      await runFfmpegEncode(framesDir, outMp4);
      fs.rmSync(framesDir, { recursive: true, force: true });
      renderedMp4s.push(outMp4);
      console.log(`Saved ${outMp4}`);
    }

    if (!onlyPhase) {
      const fullMp4 = path.join(outDir, "full-launch-60s-mute.mp4");
      await runConcat(renderedMp4s, fullMp4);
      console.log(`Saved ${fullMp4}`);
    }

    cdp.close();
  } finally {
    chrome.kill("SIGKILL");
    await new Promise((r) => setTimeout(r, 500));
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {}
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
