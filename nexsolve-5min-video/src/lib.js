// Pustaka animasi deterministik: setiap nilai bergantung HANYA pada masa t (saat).
// Tiada pemasa, tiada rawak tanpa benih, tiada keadaan dibawa antara bingkai.

export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, p) => a + (b - a) * p;
/** Kemajuan 0..1 bagi selang [t0, t0+d]. */
export const seg = (t, t0, d) => (d <= 0 ? (t >= t0 ? 1 : 0) : clamp((t - t0) / d));

export const E = {
  lin: (p) => p,
  inCubic: (p) => p * p * p,
  outCubic: (p) => 1 - Math.pow(1 - p, 3),
  inOutCubic: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  outQuint: (p) => 1 - Math.pow(1 - p, 5),
  outExpo: (p) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p)),
  inExpo: (p) => (p <= 0 ? 0 : Math.pow(2, 10 * p - 10)),
  inOutExpo: (p) =>
    p <= 0 ? 0 : p >= 1 ? 1 : p < 0.5 ? Math.pow(2, 20 * p - 10) / 2 : (2 - Math.pow(2, -20 * p + 10)) / 2,
  outBack: (p, s = 1.70158) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2),
};

/**
 * Tindak balas langkah spring teredam (analitik). 0 -> 1 dengan lajakan & mendap.
 * k = kekakuan, c = redaman, m = jisim. Nilai lalai: lajakan ~8% dan mendap < 0.6 s.
 */
export function spring(t, { k = 220, c = 17, m = 1 } = {}) {
  if (t <= 0) return 0;
  const w0 = Math.sqrt(k / m);
  const z = c / (2 * Math.sqrt(k * m));
  if (z < 1) {
    const wd = w0 * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0) / wd) * Math.sin(wd * t));
  }
  return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
}

/** Sampul kelihatan: naik di a (tempoh fi), turun berakhir di b (tempoh fo). */
export function win(t, a, b, fi = 0.45, fo = 0.45, ei = E.outCubic, eo = E.inCubic) {
  return Math.min(ei(seg(t, a, fi)), 1 - eo(seg(t, b - fo, fo)));
}

export function el(tag, cls, parent, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  if (parent) parent.appendChild(e);
  return e;
}

export function css(e, o) {
  for (const k in o) e.style[k] = o[k];
  return e;
}

/** Tetapkan transform/opacity/blur dalam satu panggilan. */
export function tf(e, { x = 0, y = 0, z = 0, s = 1, sx, sy, r = 0, rx = 0, ry = 0, o, blur, bright } = {}) {
  const scx = sx ?? s, scy = sy ?? s;
  e.style.transform =
    `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,${z.toFixed(2)}px)` +
    (rx ? ` rotateX(${rx.toFixed(3)}deg)` : '') +
    (ry ? ` rotateY(${ry.toFixed(3)}deg)` : '') +
    (r ? ` rotate(${r.toFixed(3)}deg)` : '') +
    (scx !== 1 || scy !== 1 ? ` scale(${scx.toFixed(4)},${scy.toFixed(4)})` : '');
  if (o !== undefined) {
    e.style.opacity = o.toFixed(4);
    e.style.visibility = o <= 0.001 ? 'hidden' : 'visible';
  }
  const f = [];
  if (blur) f.push(`blur(${blur.toFixed(2)}px)`);
  if (bright !== undefined) f.push(`brightness(${bright.toFixed(3)})`);
  if (blur !== undefined || bright !== undefined) e.style.filter = f.join(' ');
  return e;
}

/** Teks bertopeng: pembungkus berpadding supaya huruf menurun/menaik TIDAK terpotong. */
export function maskText(parent, text, cls = '') {
  const m = el('span', 'mask ' + cls, parent);
  const inner = el('span', '', m);
  inner.textContent = text;
  return inner;
}

/** Dedahkan teks bertopeng: naik dari bawah dengan sedikit kabur. */
export function reveal(inner, t, t0, d = 0.8, out = Infinity, outD = 0.4) {
  const p = E.outExpo(seg(t, t0, d));
  const q = E.inCubic(seg(t, out - outD, outD));
  const o = Math.min(p * 1.4, 1) * (1 - q);
  inner.style.transform = `translate3d(0,${((1 - p) * 125 - q * 35).toFixed(2)}%,0)`;
  inner.style.opacity = o.toFixed(4);
  inner.style.filter = `blur(${((1 - p) * 5 + q * 5).toFixed(2)}px)`;
  inner.style.visibility = o <= 0.001 ? 'hidden' : 'visible';
}

const norm = (w) => w.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]/gu, '');

/**
 * Rentak (beats) babak daripada cap masa perkataan dalam manifest.
 * b('Faiz') -> masa mula (saat, relatif babak) bagi kejadian pertama "Faiz".
 * b('dua', 2) -> kejadian ke-3. b.end('Afnan') -> masa tamat perkataan.
 */
export function makeBeats(scene) {
  const words = scene.words.map((w) => ({ ...w, n: norm(w.word) }));
  const find = (q, nth = 0) => {
    const k = norm(q);
    let c = 0;
    for (const w of words) {
      if (w.n.startsWith(k)) {
        if (c === nth) return w;
        c++;
      }
    }
    console.warn(`[beats] "${q}"#${nth} tiada dalam ${scene.id}`);
    return null;
  };
  const b = (q, nth = 0) => find(q, nth)?.start ?? NaN;
  b.end = (q, nth = 0) => find(q, nth)?.end ?? NaN;
  b.dur = scene.scene_duration;
  b.speech = scene.speech_duration;
  return b;
}

/**
 * Jujukan bingkai rakaman (JPEG yang diekstrak oleh ffmpeg) dengan resapan silang
 * antara bingkai bersebelahan -> gerak perlahan yang licin pada 60 fps.
 */
export class FrameSeq {
  constructor(parent, dir, count, fps, cls = 'full cover') {
    this.dir = dir; this.count = count; this.fps = fps;
    this.box = el('div', cls, parent);
    this.a = el('img', 'full cover', this.box);
    this.b = el('img', 'full cover', this.box);
    this.cur = [0, 0];
  }
  src(i) {
    const k = Math.max(1, Math.min(this.count, i));
    return `${this.dir}/${String(k).padStart(4, '0')}.jpg`;
  }
  set(srcTime, pending) {
    const f = Math.max(0, srcTime) * this.fps;
    const i0 = Math.floor(f) + 1;
    const frac = f - Math.floor(f);
    for (const [img, idx, key] of [[this.a, i0, 0], [this.b, i0 + 1, 1]]) {
      if (this.cur[key] !== idx) {
        this.cur[key] = idx;
        img.src = this.src(idx);
        pending.push(img.decode().catch(() => {}));
      }
    }
    this.b.style.opacity = frac.toFixed(3);
  }
}

/** Ikon SVG garisan ringkas (tiada emoji: fon emoji tidak dijamin dalam Chrome headless). */
export const ICON = {
  mall: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M10 16h28l-2.5 24h-23z"/><path d="M17 16v-3a7 7 0 0 1 14 0v3"/><path d="M18 24a6 6 0 0 0 12 0"/></svg>`,
  market: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18l4-9h28l4 9"/><path d="M6 18c0 3 2.5 5 5.5 5S17 21 17 18c0 3 2.5 5 5.5 5h3c3 0 5.5-2 5.5-5 0 3 2.5 5 5.5 5S42 21 42 18"/><path d="M10 23v17h28V23"/><path d="M20 40v-9h8v9"/></svg>`,
  park: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="20" r="13"/><circle cx="24" cy="20" r="2.5"/><path d="M24 7v26M11 20h26M14.8 10.8l18.4 18.4M33.2 10.8L14.8 29.2"/><path d="M17 42l7-9 7 9M13 42h22"/></svg>`,
  tower: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 42V12l12-6v36"/><path d="M26 16l10 4v22"/><path d="M19 16v2M19 23v2M19 30v2M31 25v2M31 32v2"/><path d="M8 42h32"/></svg>`,
  alert: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`,
  wrench: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6.5a4 4 0 0 0 5 5L21 13l-8 8-3.5-3.5 8-8"/><path d="M14.5 6.5L10 2 7 5l4.5 4.5"/><path d="M3 21l6.5-6.5"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7.5a4 4 0 0 1 8 0"/></svg>`,
  file: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><circle cx="10" cy="13" r="1.6"/><path d="M19 17l-4-4-6 6"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5L12 13l8.5-6.5"/></svg>`,
  chat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3.5 20l1.2-4.2A8.5 8.5 0 1 1 20.5 11.5z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5"/></svg>`,
  star: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z"/></svg>`,
  cursor: `<svg viewBox="0 0 28 28"><path d="M5 3l17 10.5-7.6 1.6 4.3 8.2-3.4 1.7-4.2-8.3L5 22z" fill="#fff" stroke="#0f172a" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  loop: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14.6-4.5L4 8"/><path d="M4 3v5h5"/><path d="M4 13a8 8 0 0 0 14.6 4.5L20 16"/><path d="M20 21v-5h-5"/></svg>`,
  x: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>`,
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10.5l5 5 5-5"/><path d="M4 19.5h16"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>`,
  print: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/></svg>`,
  sheet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M3.5 9h17M3.5 14.5h17M9.5 9v11.5"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>`,
  leaf: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19l8-8"/></svg>`,
  globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/></svg>`,
  coin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="7" rx="7.5" ry="3.5"/><path d="M4.5 7v5c0 1.9 3.4 3.5 7.5 3.5s7.5-1.6 7.5-3.5V7"/><path d="M4.5 12v5c0 1.9 3.4 3.5 7.5 3.5s7.5-1.6 7.5-3.5v-5"/></svg>`,
};

/** Laluan kursor: keys = [{t, x, y}] (tersusun). Bergerak dengan inOutCubic antara titik kunci. */
export function cursorAt(t, keys) {
  if (t <= keys[0].t) return { x: keys[0].x, y: keys[0].y };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t < b.t) {
      const p = E.inOutCubic(seg(t, a.t, b.t - a.t));
      return { x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p) };
    }
  }
  const z = keys[keys.length - 1];
  return { x: z.x, y: z.y };
}

/** Kursor + riak klik. clicks = [masa klik]. Kedudukan (x,y) = hujung penunjuk. */
export class Cursor {
  constructor(parent, color = 'var(--cyan)') {
    this.ripple = el('div', 'ripple', parent);
    css(this.ripple, { width: '60px', height: '60px', borderColor: color });
    this.el = el('div', 'cursor', parent, ICON.cursor);
  }
  render(t, keys, clicks = [], vis = 1) {
    const p = cursorAt(t, keys);
    let press = 0, rip = -1;
    for (const c of clicks) {
      if (t >= c - 0.12 && t < c + 0.18) press = Math.max(press, 1 - Math.abs(t - c) / 0.18);
      if (t >= c && t < c + 0.6) rip = (t - c) / 0.6;
    }
    tf(this.el, { x: p.x - 7, y: p.y - 4, s: 1 - press * 0.18, o: vis });
    this.el.style.transformOrigin = '7px 4px';
    if (rip >= 0) tf(this.ripple, { x: p.x - 30, y: p.y - 30, s: 0.3 + E.outCubic(rip) * 1.9, o: (1 - rip) * vis });
    else tf(this.ripple, { o: 0 });
  }
}

/**
 * Tangkapan skrin modal yang dipangkas kepada kotak modal sahaja (buang latar kelabu
 * yang dimalapkan). Koordinat dalam imej asal ditukar dengan (x - ox) * s, (y - oy) * s.
 */
export function cropShot(parent, src, full, crop, s, preload) {
  const [W, H] = full, [x0, y0, x1, y1] = crop;
  const box = el('div', 'abs shot', parent);
  css(box, { width: (x1 - x0) * s + 'px', height: (y1 - y0) * s + 'px' });
  const im = el('img', '', box);
  css(im, { position: 'absolute', left: -x0 * s + 'px', top: -y0 * s + 'px', width: W * s + 'px', height: H * s + 'px', maxWidth: 'none' });
  im.src = src;
  if (preload) preload.push(im);
  return { box, im, ox: x0, oy: y0, s, w: (x1 - x0) * s, h: (y1 - y0) * s };
}

/** Kaburkan data peribadi (telefon/e-mel pengadu) dalam tangkapan skrin — patuh PDPA 2010.
 *  rects dalam koordinat imej asal [x0,y0,x1,y1]; parent mesti memaparkan imej penuh W x H. */
export const BLUR_PII = true;
export function piiBlur(parent, rects, W, H) {
  if (!BLUR_PII) return [];
  return rects.map(([x0, y0, x1, y1]) => {
    const d = el('div', 'abs', parent);
    css(d, {
      left: (x0 / W) * 100 + '%', top: (y0 / H) * 100 + '%', width: ((x1 - x0) / W) * 100 + '%', height: ((y1 - y0) / H) * 100 + '%',
      backdropFilter: 'blur(7px)', background: 'rgba(226,232,240,.35)', borderRadius: '4px',
    });
    return d;
  });
}
