import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../..");
const htmlPath = path.join(__dirname, "kinetic-7s.html");
const outDir = path.join(repoRoot, "video-output");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "kinetic-7s.mp4");

const FPS = 30;
const WIDTH = 1920;
const HEIGHT = 1080;
const DURATION = 7.0;
const TOTAL_FRAMES = Math.round(DURATION * FPS);

const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];
const chromeBin = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!chromeBin) throw new Error("Neither Chrome nor Edge found.");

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
const PORT = 9341;
const userDataDir = path.join(outDir, ".chrome-kinetic");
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
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error("Chrome CDP did not start");
}

let msgId = 0;
async function run() {
  const targets = await waitForJson(`http://127.0.0.1:${PORT}/json/list`);
  const pageTarget = targets.find((t) => t.type === "page") || targets[0];
  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.addEventListener("open", res);
    ws.addEventListener("error", rej);
  });

  const pending = new Map();
  ws.addEventListener("message", (ev) => {
    const data = JSON.parse(ev.data);
    if (data.id && pending.has(data.id)) {
      const { resolve, reject } = pending.get(data.id);
      pending.delete(data.id);
      if (data.error) reject(new Error(data.error.message));
      else resolve(data.result);
    }
  });

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++msgId;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: WIDTH,
    height: HEIGHT,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: "window.__HEADLESS_RENDER__ = true;",
  });

  const fileUrl = "file:///" + htmlPath.replace(/\\/g, "/");
  await send("Page.navigate", { url: fileUrl });
  await new Promise((r) => setTimeout(r, 500));

  const ff = spawn(
    FFMPEG,
    [
      "-y",
      "-f", "image2pipe",
      "-vcodec", "png",
      "-r", String(FPS),
      "-i", "-",
      "-c:v", "libx264",
      "-pix_fmt", "yuv420p",
      "-crf", "17",
      "-preset", "fast",
      "-movflags", "+faststart",
      outFile,
    ],
    { stdio: ["pipe", "ignore", "pipe"] }
  );

  let ffErr = "";
  ff.stderr.on("data", (d) => (ffErr += d.toString()));

  for (let i = 0; i < TOTAL_FRAMES; i++) {
    const t = i / FPS;
    await send("Runtime.evaluate", {
      expression: `window.__seekTo(${t.toFixed(4)})`,
    });
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    const buf = Buffer.from(data, "base64");
    const ok = ff.stdin.write(buf);
    if (!ok) await new Promise((r) => ff.stdin.once("drain", r));
  }

  ff.stdin.end();
  const code = await new Promise((r) => ff.on("close", r));
  ws.close();
  chrome.kill();
  try {
    fs.rmSync(userDataDir, { recursive: true, force: true });
  } catch {
    // ignore transient Windows file lock during Chrome shutdown
  }

  if (code !== 0) {
    throw new Error(`ffmpeg failed (${code}): ${ffErr.slice(-400)}`);
  }

  const stat = fs.statSync(outFile);
  console.log(`Rendered ${outFile} (${TOTAL_FRAMES} frames, ${stat.size} bytes)`);
}

run().catch((err) => {
  console.error(err);
  try { chrome.kill(); } catch {}
  process.exit(1);
});
