#!/usr/bin/env node
// Perender deterministik NeXsolve: Chromium headless (Playwright) -> bingkai -> ffmpeg.
// Setiap bingkai bergantung hanya pada t, jadi bingkai pratonton = bingkai akhir (cuma lebih kecil).
//
// Kontrak CLI (skil motion-video-director):
//   node src/render.mjs --from <s> --to <s> --fps <n> --scale <0-1> --out <dir> [--jpg]
// Tambahan:
//   node src/render.mjs --still 21.5,72.8 --out renders/previews [--scale 1] [--names a,b]
//   node src/render.mjs --video renders/final/x.mp4 --fps 60 [--from s --to s] [--audio a.mp3]
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const flag = (k) => argv.includes('--' + k);

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };

function serve() {
  const srv = createServer(async (req, res) => {
    try {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p === '/') p = '/src/index.html';
      const file = resolve(ROOT, '.' + p);
      if (!file.startsWith(ROOT)) throw new Error('luar akar');
      const buf = await readFile(file);
      res.writeHead(200, { 'Content-Type': MIME[extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'max-age=3600' });
      res.end(buf);
    } catch {
      res.writeHead(404); res.end('404');
    }
  });
  return new Promise((ok) => srv.listen(0, '127.0.0.1', () => ok(srv)));
}

async function openPage(scale) {
  const srv = await serve();
  const port = srv.address().port;
  const browser = await chromium.launch({ args: ['--force-color-profile=srgb', '--disable-lcd-text', '--font-render-hinting=none'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale });
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.error('[halaman]', m.text()); });
  page.on('pageerror', (e) => console.error('[halaman] ralat:', e.message));
  await page.goto(`http://127.0.0.1:${port}/src/index.html`);
  await page.evaluate(() => window.__ready);
  const total = await page.evaluate(() => window.TOTAL);
  return { srv, browser, page, total };
}

async function shot(page, t, type, quality) {
  await page.evaluate((tt) => window.renderFrame(tt), t);
  return page.screenshot({ type, quality: type === 'jpeg' ? quality : undefined, animations: 'disabled' });
}

async function main() {
  const scale = parseFloat(opt('scale', '1'));
  const out = opt('out', 'renders/previews');
  const { srv, browser, page, total } = await openPage(scale);
  const t0 = Date.now();
  try {
    if (opt('still')) {
      const times = opt('still').split(',').map(Number);
      const names = (opt('names') || '').split(',').filter(Boolean);
      await mkdir(out, { recursive: true });
      for (const [i, t] of times.entries()) {
        const jpg = flag('jpg');
        const buf = await shot(page, t, jpg ? 'jpeg' : 'png', 92);
        const name = (names[i] || `still_t${t.toFixed(2)}`) + (jpg ? '.jpg' : '.png');
        await writeFile(join(out, name), buf);
        console.log(`still: ${join(out, name)}`);
      }
    } else if (opt('video')) {
      const fps = parseInt(opt('fps', '60'), 10);
      const from = parseFloat(opt('from', '0'));
      const to = parseFloat(opt('to', String(total)));
      const file = opt('video');
      await mkdir(dirname(file), { recursive: true });
      const n = Math.round((to - from) * fps);
      const audio = opt('audio');
      const args = ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-'];
      if (audio) args.push('-ss', String(from), '-t', String(to - from), '-i', audio);
      args.push('-c:v', 'libx264', '-preset', opt('preset', 'medium'), '-crf', opt('crf', '16'), '-pix_fmt', 'yuv420p', '-r', String(fps));
      if (audio) args.push('-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest');
      args.push('-movflags', '+faststart', file);
      const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
      const done = new Promise((ok, bad) => ff.on('close', (c) => (c === 0 ? ok() : bad(new Error('ffmpeg ' + c)))));
      for (let i = 0; i < n; i++) {
        const buf = await shot(page, from + i / fps, 'jpeg', 95);
        if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
        if (i % (fps * 5) === 0) process.stdout.write(`\r${(from + i / fps).toFixed(1)}s / ${to.toFixed(1)}s  (${((Date.now() - t0) / 1000).toFixed(0)}s berlalu)   `);
      }
      ff.stdin.end();
      await done;
      console.log(`\nvideo: ${file}`);
    } else {
      // Kontrak preview.mjs: --from --to --fps --scale --out --jpg -> 00000.jpg, 00001.jpg, ...
      const fps = parseFloat(opt('fps', '8'));
      const from = parseFloat(opt('from', '0'));
      const to = parseFloat(opt('to', String(total)));
      await mkdir(out, { recursive: true });
      const n = Math.max(1, Math.round((to - from) * fps));
      for (let i = 0; i < n; i++) {
        const buf = await shot(page, from + i / fps, 'jpeg', 85);
        await writeFile(join(out, String(i).padStart(5, '0') + '.jpg'), buf);
      }
      console.log(`${n} bingkai -> ${out}`);
    }
  } finally {
    await browser.close();
    srv.close();
  }
  console.log(`siap dalam ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}

main().catch((e) => { console.error(e); process.exit(1); });
