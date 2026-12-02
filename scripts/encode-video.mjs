// Re-encode any clinic video (e.g. a real walkthrough filmed with a gimbal)
// into the scroll-scrub friendly files the tour uses.
//
//   npm run video -- caminho/para/video.mp4
//
// Key detail: -g 3 puts a keyframe every 3 frames, so seeking backwards
// (scrolling up) stays smooth. Normal web video uses -g 240+, which stutters.
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ffmpeg = require.resolve("@ffmpeg-installer/win32-x64/ffmpeg.exe");
const input = process.argv[2];
if (!input) {
  console.error("Uso: npm run video -- <arquivo-de-entrada>");
  process.exit(1);
}

const out = "public/video";
const run = (args) => execFileSync(ffmpeg, ["-y", "-hide_banner", "-loglevel", "error", "-i", input, ...args], { stdio: "inherit" });
const vp9 = (crf) => ["-c:v", "libvpx-vp9", "-b:v", "0", "-crf", String(crf), "-g", "3", "-keyint_min", "3", "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", "-an"];

console.log("WebM desktop…");
run(["-vf", "fps=24,scale=1280:-2", ...vp9(42), `${out}/clinica.webm`]);
console.log("WebM mobile…");
run(["-vf", "fps=24,scale=854:-2", ...vp9(44), `${out}/clinica-mobile.webm`]);
console.log("MP4 fallback…");
run(["-vf", "fps=24,scale=1280:-2", "-c:v", "libx264", "-crf", "28", "-g", "3", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", `${out}/clinica.mp4`]);
console.log("Poster…");
run(["-frames:v", "1", "-vf", "scale=1280:-2", "-c:v", "libwebp", "-quality", "80", `${out}/poster.webp`]);
console.log("Pronto. Ajuste os tempos dos capítulos em src/components/ScrollVideoTour.tsx.");
