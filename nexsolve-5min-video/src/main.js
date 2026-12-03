import { el, css, seg, E, makeBeats } from './lib.js';
import act1 from './scenes/act1.js';
import act3 from './scenes/act3.js';
import act5 from './scenes/act5.js';
import act6 from './scenes/act6.js';
import placeholder from './scenes/placeholder.js';

const MODULES = {
  scene_01_intro: act1,
  scene_03_adaptasi: act3,
  scene_05_langkah2_admin_sla: act5,
  scene_06_langkah3_closed_loop_csi: act6,
};
const SHORT = ['Pengenalan', 'Masalah', 'Multi-Sektor', 'Langkah 1 · Pengadu', 'Langkah 2 · Admin & SLA',
  'Langkah 3 · Closed-Loop & CSI', 'Tadbir Urus', 'Impak & Penutup'];

const stage = document.getElementById('stage');
const pending = [];
let scenes = [];
let total = 0;

async function loadJSON(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
}

/** Pecahkan perkataan kepada frasa kapsyen (jeda > 0.3 s atau maks 9 perkataan). */
function buildCaptionChunks(sc) {
  // 1) frasa ikut jeda > 0.3 s; 2) frasa panjang dipecah seimbang (maks 9 patah);
  // 3) cebisan 1-2 patah dicantum ke jiran supaya tiada kapsyen sepatah yang tergantung.
  // tanda baca skrip (koma, noktah, titik bertindih, sengkang) dipadankan ke perkataan TTS
  const nz = (x) => x.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
  const toks = sc.script.split(/\s+/).filter((x) => nz(x));
  let ti = 0;
  const hard = new Set();
  const brk = sc.words.map((w) => {
    const k = nz(w.word);
    for (let j = ti; j < Math.min(toks.length, ti + 4); j++) {
      if (nz(toks[j]).startsWith(k) || k.startsWith(nz(toks[j]))) {
        ti = j + 1;
        if (/[.!?]$/.test(toks[j])) hard.add(w);
        return /[,.:;!?\u2014]$/.test(toks[j]);
      }
    }
    return false;
  });
  const phrases = [];
  sc.words.forEach((w, i) => {
    const prev = sc.words[i - 1];
    if (!prev || w.start - prev.end > 0.3 || brk[i - 1]) phrases.push([]);
    phrases.at(-1).push(w);
  });
  let pieces = [];
  for (const ph of phrases) {
    const n = Math.ceil(ph.length / Math.ceil(ph.length / 9));
    for (let i = 0; i < ph.length; i += n) pieces.push(ph.slice(i, i + n));
  }
  for (let i = 0; i < pieces.length; i++) {
    if (pieces[i].length > 2 || pieces.length < 2) continue;
    if (i > 0 && !hard.has(pieces[i - 1].at(-1)) && pieces[i - 1].length + pieces[i].length <= 11) {
      pieces[i - 1] = pieces[i - 1].concat(pieces[i]); pieces.splice(i, 1); i--;
    } else if (i + 1 < pieces.length && !hard.has(pieces[i].at(-1)) && pieces[i + 1].length + pieces[i].length <= 11) {
      pieces[i + 1] = pieces[i].concat(pieces[i + 1]); pieces.splice(i, 1); i--;
    }
  }
  const chunks = pieces.map((pc) => ({
    words: pc.map((w) => ({ text: w.word, t0: sc.start_time + w.start, t1: sc.start_time + w.end })),
  }));
  chunks.forEach((c) => { c.t0 = c.words[0].t0 - 0.12; });
  chunks.forEach((c, i) => {
    const next = chunks[i + 1];
    c.t1 = next ? Math.min(next.t0, c.words.at(-1).t1 + 0.9) : c.words.at(-1).t1 + 0.9;
  });
  return chunks;
}

function buildCaptions() {
  const box = el('div', '', stage);
  box.id = 'captions';
  const cap = el('div', 'cap', box);
  const chunks = scenes.flatMap((s) => buildCaptionChunks(s.data));
  let shown = null;
  return (T, theme, hidden) => {
    box.className = theme === 'light' ? 'light' : '';
    const c = chunks.find((k) => T >= k.t0 && T < k.t1);
    if (!c || hidden) { box.style.opacity = 0; return; }
    if (shown !== c) {
      cap.innerHTML = c.words.map((w) => `<span class="w">${w.text}</span>`).join(' ');
      shown = c;
    }
    const spans = cap.children;
    c.words.forEach((w, i) => {
      spans[i].className = 'w ' + (T >= w.t1 ? 'past' : T >= w.t0 ? 'now' : 'future');
    });
    const p = Math.min(E.outCubic(seg(T, c.t0, 0.18)), 1 - seg(T, c.t1 - 0.12, 0.12));
    box.style.opacity = p.toFixed(3);
    box.style.transform = `translateY(${((1 - p) * 10).toFixed(1)}px)`;
  };
}

function buildChapter() {
  const bar = el('div', '', stage);
  bar.id = 'chapter';
  const label = el('div', '', stage);
  label.id = 'chapterLabel';
  const segs = scenes.map((s) => {
    const sg = el('div', 'seg', bar);
    css(sg, { flex: `${s.dur} 0 0` });
    return el('div', 'fill', sg);
  });
  return (T, theme) => {
    scenes.forEach((s, i) => {
      segs[i].style.width = (seg(T, s.start, s.dur) * 100).toFixed(3) + '%';
    });
    const i = Math.max(0, scenes.findIndex((s) => T >= s.start && T < s.end));
    label.className = theme === 'light' ? 'light' : '';
    label.textContent = `${String(i + 1).padStart(2, '0')}/08 · ${SHORT[i].toUpperCase()}`;
  };
}

async function init() {
  const manifest = await loadJSON('/audio_scenes/voiceover_manifest.json');
  const meta = await loadJSON('/cache/img/manifest.json');
  total = manifest.total_duration;
  const img = (key) => '/' + meta[key].file;
  const preload = [];
  const ctx0 = { meta, img, pending, preload };

  scenes = manifest.scenes.map((data, i) => {
    const root = el('section', 'scene', stage);
    root.dataset.id = data.id;
    const mod = MODULES[data.id] || placeholder;
    const b = makeBeats(data);
    const api = mod.build({ ...ctx0, root, data, b, index: i, short: SHORT[i] });
    return {
      data, root, mod, api,
      start: data.start_time, dur: data.scene_duration, end: data.start_time + data.scene_duration,
      theme: api.theme || mod.theme || 'dark',
    };
  });

  const renderCaptions = buildCaptions();
  const renderChapter = buildChapter();

  window.renderFrame = async (T) => {
    pending.length = 0;
    let active = scenes[0];
    for (const s of scenes) {
      const vis = T >= s.start - (s.api.pre || 0) && T < s.end + (s.api.post || 0);
      s.root.style.display = vis ? 'block' : 'none';
      if (vis) s.api.render(T - s.start, T);
      if (T >= s.start && T < s.end) active = s;
    }
    const lt = T - active.start;
    const theme = typeof active.theme === 'function' ? active.theme(lt) : active.theme;
    renderCaptions(T, theme, active.api.hideCaptions?.(lt));
    renderChapter(T, theme);
    await Promise.all(pending);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  };
  window.TOTAL = total;

  await Promise.all([
    document.fonts.load('800 80px "Plus Jakarta Sans"'),
    document.fonts.load('700 40px "Plus Jakarta Sans"'),
    document.fonts.load('600 30px "Plus Jakarta Sans"'),
    document.fonts.load('500 20px "Plus Jakarta Sans"'),
    document.fonts.load('700 30px "JetBrains Mono"'),
    document.fonts.load('500 20px "JetBrains Mono"'),
  ]);
  await document.fonts.ready;
  await Promise.all(preload.map((i) => (i.complete ? i.decode() : i.decode()).catch(() => {})));
  return true;
}

window.__ready = init().catch((e) => {
  console.error('INIT ERROR', e);
  throw e;
});
