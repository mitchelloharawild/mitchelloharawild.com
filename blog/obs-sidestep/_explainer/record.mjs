// Render the explainer to MP4, frame-exact: seeks the animation to each
// 1/30 s step in headless Chrome, screenshots it, and pipes frames to ffmpeg.
// The recorded loop starts with the 06 → 01 cross-fade, so it loops seamlessly
// (and its first frame, the end card, makes a good thumbnail).
//
// Output suits LinkedIn (and most social sites): 1920×1080, 30 fps, H.264 High,
// yuv420p, a silent AAC track (some uploaders reject video with no audio),
// faststart. Bitrate is generous because LinkedIn re-encodes on upload.
//
//   npm i playwright            (once, anywhere on NODE_PATH)
//   node record.mjs [out.mp4]   (default: obs-sidestep-explainer.mp4 here)
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = process.argv[2] ?? path.join(here, "obs-sidestep-explainer.mp4");
const FPS = 30;

const browser = await chromium.launch({ executablePath: process.env.CHROME ?? undefined });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.goto(pathToFileURL(path.join(here, "index.html")) + "?clean");
await page.waitForFunction(() => window.explainer?.state.beat !== undefined);
await page.evaluate(() => document.fonts.ready);
const total = await page.evaluate(() => window.explainer.TOTAL);

const ff = spawn("ffmpeg", ["-y", "-loglevel", "error",
  "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
  "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=48000",
  "-map", "0:v", "-map", "1:a", "-shortest",
  "-c:v", "libx264", "-profile:v", "high", "-level", "4.1", "-preset", "slow", "-crf", "18", "-tune", "animation",
  "-pix_fmt", "yuv420p", "-r", String(FPS), "-g", String(FPS * 2),
  "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });

const frames = Math.round(total / 1000 * FPS);
for (let f = 0; f < frames; f++) {
  await page.evaluate(async ms => {
    window.explainer.seek(ms);
    await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
  }, f * 1000 / FPS);
  ff.stdin.write(await page.screenshot({ type: "png" }));
}
ff.stdin.end();
await new Promise(r => ff.on("close", r));
await browser.close();
console.log(`${frames} frames → ${out}`);
