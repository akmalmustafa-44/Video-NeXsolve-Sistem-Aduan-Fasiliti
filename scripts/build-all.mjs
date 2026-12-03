import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ASSETS_DIR = path.resolve("public/assets");
const OUT_DIR = path.resolve("out");
const PYTHON_CMD = process.platform === "win32" ? "python" : "python3";

function run(cmd) {
  console.log(`\n▶ Menjalankan: ${cmd}`);
  execSync(cmd, { stdio: "inherit" });
}

console.log("====================================================");
console.log("  PIPELINE AUTOMATIK VIDEO NEXSOLVE 5 MINIT (A - Z) ");
console.log("====================================================");

// 1. Muat turun aset Google Drive jika belum lengkap
fs.mkdirSync(ASSETS_DIR, { recursive: true });
const existingFiles = fs
  .readdirSync(ASSETS_DIR)
  .filter((f) => !f.startsWith("."));

if (existingFiles.length < 27) {
  // Fail yang sudah ada dilangkau; GDRIVE_URL boleh menukar folder sumber.
  console.log("\n[1/4] Memuat turun aset dari Google Drive...");
  run(`${PYTHON_CMD} scripts/download_assets.py "${ASSETS_DIR}"`);
} else {
  console.log(`\n[1/4] ✓ ${existingFiles.length} fail aset sudah sedia di public/assets/`);
}

// 2. Jana semua Voiceover BM + BGM + SFX + timeline.json secara serentak
console.log("\n[2/4] Menjana Voiceover Neural BM, BGM & SFX...");
run(`${PYTHON_CMD} scripts/generate_audio_bundle.py`);

// 3. Semak TypeScript sebelum render
console.log("\n[3/4] Menyemak ketepatan kod TypeScript...");
run("npx tsc --noEmit");

// 4. Render Video 5 Minit lengkap (Motion + Voiceover + Auto-Ducked BGM + SFX)
console.log("\n[4/4] Merender video akhir 1080p 30fps...");
fs.mkdirSync(OUT_DIR, { recursive: true });
run(
  "npx remotion render src/index.ts NeXsolveMaster out/NeXsolve_5Min_Final.mp4 --codec=h264 --audio-codec=aac --concurrency=50%"
);

console.log("\n✅ SIAP SEPENUHNYA!");
console.log("   Fail video akhir: out/NeXsolve_5Min_Final.mp4");
