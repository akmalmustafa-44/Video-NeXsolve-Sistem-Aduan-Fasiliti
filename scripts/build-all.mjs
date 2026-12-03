import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const DRIVE_URL =
  process.env.GDRIVE_URL ||
  "https://drive.google.com/drive/folders/1SK582JUt8eDUWpr6uTrBn3GS1LXrBi-p?usp=drive_link";

const ASSETS_DIR = path.resolve("public/assets");
const OUT_DIR = path.resolve("out");
const PYTHON_CMD = process.platform === "win32" ? "python" : "python3";

function run(cmd) {
  console.log(`\n▶ Menjalankan: ${cmd}`);
  execSync(cmd, { stdio: "inherit" });
}

function flattenAssetsDir(dir) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      flattenAssetsDir(full);
      const subEntries = fs.readdirSync(full);
      for (const sub of subEntries) {
        const src = path.join(full, sub);
        const dest = path.join(dir, sub);
        if (!fs.existsSync(dest)) {
          fs.renameSync(src, dest);
        }
      }
      try {
        fs.rmdirSync(full);
      } catch {
        // Ignore non-empty folder
      }
    }
  }
}

console.log("====================================================");
console.log("  PIPELINE AUTOMATIK VIDEO NEXSOLVE 5 MINIT (A - Z) ");
console.log("====================================================");

// 1. Muat turun aset Google Drive jika belum lengkap
fs.mkdirSync(ASSETS_DIR, { recursive: true });
const existingFiles = fs
  .readdirSync(ASSETS_DIR)
  .filter((f) => !f.startsWith("."));

if (existingFiles.length < 15) {
  console.log("\n[1/4] Memuat turun aset dari Google Drive...");
  try {
    run(`gdown --folder "${DRIVE_URL}" -O "${ASSETS_DIR}" --remaining-ok`);
  } catch {
    run(`${PYTHON_CMD} -m gdown --folder "${DRIVE_URL}" -O "${ASSETS_DIR}" --remaining-ok`);
  }
  flattenAssetsDir(ASSETS_DIR);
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
