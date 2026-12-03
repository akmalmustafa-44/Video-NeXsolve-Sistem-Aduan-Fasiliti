// BABAK 2 — Pernyataan Masalah & Hak Keselamatan Pengguna
// B-roll kertas manual (berbingkai, skrin belah) + kad kesakitan dicoret -> rakaman penuh + cop kinetik ->
// kilasan sumbang saran Resolve-X -> grid pelan tindakan digital bercahaya -> banjir kertas ke Babak 3.
import { el, css, tf, seg, E, spring, lerp, maskText, reveal, ICON, FrameSeq } from '../lib.js';

const SVGNS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs, parent) => {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent.appendChild(e);
  return e;
};

export default {
  theme: 'dark',
  build({ root, b, pending }) {
    const T = {
      sebelum: b('Sebelum'), borang: b('borang'), berselerak: b('berselerak'), kelewatan: b('Kelewatan'),
      pemantauan: b('pemantauan'), risiko: b('risiko'), aduan: b('Aduan', 1), tercicir: b('tercicir'), status: b('status'),
      dijejaki: b('dijejaki'), hak: b('hak'), terjejas: b('terjejas'), soal: b('Persoalannya'), bagaimana: b('bagaimana'),
      kelemahan: b('kelemahan'), ekosistem: b('ekosistem'), pantas: b('pantas'), telus: b('telus'), akaun: b('berakauntabiliti'),
      end: b.dur,
    };
    const FULL = T.aduan - 0.35;      // bingkai -> skrin penuh
    const BR = T.soal - 0.3;          // kilasan sumbang saran
    const GRID = T.ekosistem - 0.25;  // pelan tindakan digital

    root.style.background = '#06080f';

    // ---------- Rakaman A (kertas manual) ----------
    const stageA = el('div', 'full', root);
    css(stageA, { perspective: '2000px' });
    const frameA = el('div', 'abs', stageA);
    css(frameA, { left: '90px', top: '200px', width: '1040px', height: '585px', borderRadius: '22px', overflow: 'hidden', boxShadow: '0 50px 120px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.1)', transformOrigin: '50% 50%' });
    const vidA = new FrameSeq(frameA, '/cache/frames/brollA', 540, 30);
    const gradeA = el('div', 'full', frameA);
    css(gradeA, { background: 'linear-gradient(180deg, rgba(6,8,15,.1), rgba(6,8,15,.55)), radial-gradient(120% 100% at 50% 40%, transparent 50%, rgba(80,0,0,.35) 100%)' });
    const chipA = el('div', 'abs pill mono', frameA);
    css(chipA, { left: '24px', top: '22px', background: 'rgba(9,13,22,.72)', border: '1px solid rgba(239,68,68,.6)', color: '#fecaca', fontSize: '17px', letterSpacing: '.1em' });
    chipA.innerHTML = '<span class="dot" style="width:11px;height:11px;border-radius:50%;background:#ef4444;box-shadow:0 0 12px #ef4444"></span>SEBELUM · KAEDAH MANUAL';
    const recDot = chipA.querySelector('.dot');

    // Lajur kanan: tajuk + kad kesakitan
    const head = el('div', 'abs', root);
    css(head, { left: '1190px', top: '196px', width: '680px' });
    const eyebrow = el('div', 'mono', head);
    css(eyebrow, { fontSize: '19px', letterSpacing: '.2em', color: '#f87171', marginBottom: '14px' });
    const eyeIn = maskText(eyebrow, 'PERNYATAAN MASALAH');
    const h1 = el('div', '', head);
    css(h1, { fontSize: '50px', fontWeight: 800, lineHeight: 1.12, letterSpacing: '-.01em' });
    const h1a = maskText(h1, 'Hak keselamatan');
    el('br', '', h1);
    const h1b = maskText(h1, 'pengguna dipertaruhkan.');
    css(h1b, { color: 'rgba(255,255,255,.62)' });

    const PAINS = [
      { at: T.borang - 0.2, strike: T.berselerak + 0.45, pulse: T.tercicir, icon: 'x', col: '#ef4444', title: 'Borang Kertas Berselerak', cons: 'Risiko Tercicir' },
      { at: T.kelewatan - 0.2, strike: T.pemantauan + 0.5, pulse: T.dijejaki, icon: 'x', col: '#ef4444', title: 'Tiada Pemantauan Masa Nyata', cons: 'Kelewatan Pembaikan' },
      { at: T.risiko - 0.2, strike: null, pulse: T.hak, icon: 'alert', col: '#f59e0b', title: 'Menjejaskan Keselamatan & Hak Pengguna Awam', cons: null },
    ];
    const pains = PAINS.map((p, i) => {
      const c = el('div', 'abs glass-dark', root);
      css(c, { left: '1190px', top: 382 + i * 150 + 'px', width: '650px', height: '128px', display: 'flex', alignItems: 'center', gap: '22px', padding: '0 28px', borderColor: 'rgba(255,255,255,.12)' });
      c.innerHTML = `<div class="ic" style="width:62px;height:62px;flex:none;border-radius:16px;display:flex;align-items:center;justify-content:center;background:${p.col}22;color:${p.col}"><span style="width:34px;height:34px;display:inline-flex">${ICON[p.icon]}</span></div>
        <div style="flex:1;min-width:0"><div class="tt" style="position:relative;display:inline-block;font-size:${p.cons ? 27 : 25}px;font-weight:800;line-height:1.2">${p.title}<span class="st" style="position:absolute;left:-4px;right:-4px;top:54%;height:4px;border-radius:2px;background:#ef4444;transform-origin:left center;transform:scaleX(0)"></span></div>
        ${p.cons ? `<div class="cs mono" style="margin-top:8px;font-size:19px;font-weight:700;color:#f87171;letter-spacing:.04em">→ ${p.cons.toUpperCase()}</div>` : ''}</div>`;
      return { ...p, c, st: c.querySelector('.st'), cs: c.querySelector('.cs'), tt: c.querySelector('.tt') };
    });

    // ---------- Cop kinetik (skrin penuh) ----------
    const stamps = el('div', 'abs', root);
    css(stamps, { left: '110px', bottom: '170px' });
    const STAMPS = [[T.tercicir - 0.1, 'Aduan tercicir.'], [T.status - 0.05, 'Status sukar dijejaki.'], [T.terjejas - 0.25, 'Hak pengguna terjejas.']];
    const stampEls = STAMPS.map(([at, txt], i) => {
      const line = el('div', '', stamps);
      css(line, { fontSize: '76px', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-.015em', color: i === 2 ? '#fca5a5' : '#fff' });
      return { at, inner: maskText(line, txt), line };
    });
    const bar = el('div', '', stamps);
    css(bar, { height: '7px', width: '420px', marginTop: '22px', borderRadius: '4px', background: 'linear-gradient(90deg,#ef4444,#f59e0b)', transformOrigin: 'left center' });

    // ---------- Rakaman B (sumbang saran Resolve-X) + grid pelan ----------
    const stageB = el('div', 'full', root);
    const vidB = new FrameSeq(stageB, '/cache/frames/brollB', 126, 30);
    const tint = el('div', 'full', stageB);
    css(tint, { background: '#0e7490', mixBlendMode: 'color', opacity: 0 });
    const gradeB = el('div', 'full', stageB);
    css(gradeB, { background: 'linear-gradient(90deg, rgba(4,20,32,.88) 0%, rgba(4,20,32,.55) 45%, rgba(4,20,32,.25) 100%)' });
    const q = el('div', 'abs', stageB);
    css(q, { left: '110px', top: '330px', width: '1100px' });
    const qEye = el('div', 'mono', q);
    css(qEye, { fontSize: '20px', letterSpacing: '.2em', color: '#7ff3f8', marginBottom: '18px' });
    const qEyeIn = maskText(qEye, 'KIK RESOLVE-X · SESI SUMBANG SARAN');
    const qT = el('div', '', q);
    css(qT, { fontSize: '82px', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-.02em' });
    const q1 = maskText(qT, 'Bagaimana menukar');
    el('br', '', qT);
    const q2 = maskText(qT, 'kelemahan manual?');
    css(q2, { color: '#7ff3f8' });

    const bp = el('div', 'full', root);
    css(bp, { background: 'radial-gradient(1200px 800px at 50% 45%, #0b2a4a 0%, #071728 55%, #050b14 100%)' });
    const bsvg = svgEl('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080, class: 'full' }, bp);
    const gridLines = [];
    for (let x = 0; x <= 1920; x += 80) gridLines.push(svgEl('line', { x1: x, y1: 0, x2: x, y2: 1080, stroke: 'rgba(0,173,181,.16)', 'stroke-width': 1.2 }, bsvg));
    for (let y = 40; y <= 1080; y += 80) gridLines.push(svgEl('line', { x1: 0, y1: y, x2: 1920, y2: y, stroke: 'rgba(0,173,181,.16)', 'stroke-width': 1.2 }, bsvg));
    // pelan menara bergaya (garis cyan dilukis)
    const TOWER = [
      'M 820 860 L 820 330 L 960 250 L 960 860', 'M 960 300 L 1110 360 L 1110 860', 'M 760 860 L 1170 860',
      'M 845 380 L 935 335 M 845 450 L 935 410 M 845 520 L 935 485 M 845 590 L 935 560 M 845 660 L 935 635 M 845 730 L 935 710',
      'M 985 360 L 1085 400 M 985 430 L 1085 465 M 985 500 L 1085 530 M 985 570 L 1085 595 M 985 640 L 1085 660 M 985 710 L 1085 725',
    ];
    const towerPaths = TOWER.map((d) => {
      const p = svgEl('path', { d, fill: 'none', stroke: '#22d3ee', 'stroke-width': 3, 'stroke-linecap': 'round', style: 'filter: drop-shadow(0 0 8px rgba(34,211,238,.8))' }, bsvg);
      return p;
    });
    const NODES = [[560, 420], [600, 700], [1350, 380], [1400, 660], [700, 250], [1260, 230]];
    const links = NODES.map(([x, y]) => svgEl('path', { d: `M ${x} ${y} L ${x < 960 ? 820 : 1110} ${y < 500 ? 420 : 640}`, fill: 'none', stroke: 'rgba(16,185,129,.7)', 'stroke-width': 2, 'stroke-dasharray': '6 8' }, bsvg));
    const nodes = NODES.map(([x, y]) => svgEl('circle', { cx: x, cy: y, r: 9, fill: '#10b981', style: 'filter: drop-shadow(0 0 10px #10b981)' }, bsvg));
    const bpTitle = el('div', 'abs', bp);
    css(bpTitle, { left: 0, right: 0, top: '120px', textAlign: 'center' });
    const bpEye = el('div', 'mono', bpTitle);
    css(bpEye, { fontSize: '20px', letterSpacing: '.24em', color: '#7ff3f8' });
    const bpEyeIn = maskText(bpEye, 'EKOSISTEM DIGITAL');
    const words = el('div', 'abs center', bp);
    css(words, { left: 0, right: 0, top: '900px', gap: '22px' });
    const WORDS = [[T.pantas, 'Pantas', '#00adb5', 'clock'], [T.telus, 'Telus', '#10b981', 'eye'], [T.akaun, 'Berakauntabiliti', '#2563eb', 'shield']];
    const wEls = WORDS.map(([at, txt, col, ic]) => {
      const w = el('div', 'pill', words);
      css(w, { fontSize: '30px', padding: '14px 28px', background: col, color: '#fff', boxShadow: `0 16px 40px ${col}88` });
      w.innerHTML = `<span style="width:30px;height:30px;display:inline-flex">${ICON[ic]}</span>${txt}`;
      return { at, w };
    });

    // ---------- Banjir kertas -> Babak 3 ----------
    const flood = el('div', 'full', root);
    css(flood, { background: '#f5f5f2' });

    return {
      render(t) {
        // Rakaman A
        const aOn = t < BR + 0.3;
        stageA.style.display = aOn ? 'block' : 'none';
        if (aOn) vidA.set(0.45 + t * 0.9, pending);
        const fIn = spring(t - 0.05, { k: 120, c: 15 });
        const full = E.inOutExpo(seg(t, FULL, 0.9));
        const fx = lerp(90, 0, full), fy = lerp(200, 0, full), fw = lerp(1040, 1920, full), fh = lerp(585, 1080, full);
        css(frameA, { left: fx + 'px', top: fy + 'px', width: fw + 'px', height: fh + 'px', borderRadius: lerp(22, 0, full) + 'px' });
        tf(frameA, { ry: lerp(9, 0, full) * fIn, x: (1 - fIn) * -160, s: lerp(0.92, 1, fIn), o: Math.min(1, seg(t, 0, 0.35)) });
        gradeA.style.background = `linear-gradient(90deg, rgba(6,8,15,${(0.15 + full * 0.7).toFixed(3)}) 0%, rgba(6,8,15,${(0.1 + full * 0.35).toFixed(3)}) 60%, rgba(6,8,15,.15) 100%), radial-gradient(120% 100% at 50% 40%, transparent 50%, rgba(90,0,0,${(0.3 + full * 0.25).toFixed(3)}) 100%)`;
        recDot.style.opacity = (0.35 + 0.65 * (Math.sin(t * 6) > 0 ? 1 : 0.3)).toFixed(2);
        tf(chipA, { o: Math.min(1, seg(t, 0.4, 0.3)) * (1 - full) });

        const out = E.inCubic(seg(t, FULL - 0.1, 0.45));
        reveal(eyeIn, t, 0.25, 0.7);
        reveal(h1a, t, 0.45, 0.8);
        reveal(h1b, t, 0.62, 0.8);
        tf(head, { x: out * 700, o: 1 - out });
        pains.forEach((p, i) => {
          const sp = spring(t - p.at, { k: 190, c: 15 });
          const pulse = Math.max(0, 1 - Math.abs(t - p.pulse - 0.25) / 0.5);
          tf(p.c, { x: (1 - sp) * 140 + out * (700 + i * 120), ry: (1 - sp) * -18, o: Math.min(1, seg(t, p.at, 0.2)) * (1 - out) });
          p.c.style.boxShadow = `0 30px 70px rgba(0,0,0,.5), 0 0 ${(pulse * 50).toFixed(1)}px rgba(239,68,68,${(pulse * 0.8).toFixed(2)})`;
          p.c.style.borderColor = pulse > 0.05 ? `rgba(239,68,68,${(0.3 + pulse * 0.6).toFixed(2)})` : 'rgba(255,255,255,.12)';
          if (p.strike != null) {
            p.st.style.transform = `scaleX(${E.inOutCubic(seg(t, p.strike, 0.4)).toFixed(4)})`;
            p.tt.style.color = `rgba(255,255,255,${lerp(1, 0.55, seg(t, p.strike, 0.4)).toFixed(3)})`;
            tf(p.cs, { x: (1 - E.outCubic(seg(t, p.strike + 0.3, 0.5))) * -20, o: E.outCubic(seg(t, p.strike + 0.3, 0.4)) });
          }
        });

        // Cop kinetik
        const sOut = E.inCubic(seg(t, BR - 0.4, 0.4));
        stampEls.forEach((s, i) => {
          reveal(s.inner, t, s.at, 0.6);
          const next = stampEls[i + 1];
          s.line.style.opacity = next && t > next.at + 0.2 ? 0.45 : 1;
        });
        tf(stamps, { o: 1 - sOut, x: -sOut * 60 });
        bar.style.transform = `scaleX(${E.outExpo(seg(t, T.tercicir, 0.9)).toFixed(4)})`;

        // Rakaman B: kilasan sebat
        const bOn = t >= BR - 0.05 && t < GRID + 0.9;
        stageB.style.display = bOn ? 'block' : 'none';
        if (bOn) {
          vidB.set(Math.max(0, t - BR) * 0.95, pending);
          const w = E.outExpo(seg(t, BR, 0.55));
          tf(stageB, { x: (1 - w) * 1920, blur: (1 - w) * 18 });
          const toBp = E.inOutCubic(seg(t, GRID, 0.8));
          vidB.box.style.filter = `grayscale(${(toBp * 0.9).toFixed(2)}) brightness(${lerp(1, 0.55, toBp).toFixed(2)})`;
          tint.style.opacity = (toBp * 0.85).toFixed(3);
          reveal(qEyeIn, t, BR + 0.35, 0.6);
          reveal(q1, t, T.bagaimana - 0.1, 0.7);
          reveal(q2, t, T.kelemahan - 0.1, 0.7);
          tf(q, { o: 1 - toBp, y: -toBp * 40 });
        }

        // Grid pelan tindakan
        const g = seg(t, GRID, 0.01);
        bp.style.display = g > 0 ? 'block' : 'none';
        if (g > 0) {
          const gin = E.inOutCubic(seg(t, GRID, 0.8));
          tf(bp, { o: gin, s: lerp(1.08, 1, gin) });
          gridLines.forEach((l, i) => l.setAttribute('opacity', E.outCubic(seg(t, GRID + (i % 13) * 0.03, 0.5)).toFixed(3)));
          towerPaths.forEach((p, i) => {
            const L = 1400;
            p.setAttribute('stroke-dasharray', L);
            p.setAttribute('stroke-dashoffset', ((1 - E.inOutCubic(seg(t, GRID + 0.3 + i * 0.22, 1.3))) * L).toFixed(1));
          });
          nodes.forEach((n, i) => {
            const sp = spring(t - (GRID + 0.9 + i * 0.12), { k: 260, c: 14 });
            n.setAttribute('r', (9 * sp).toFixed(2));
            links[i].setAttribute('opacity', Math.min(1, seg(t, GRID + 1 + i * 0.12, 0.3)).toFixed(3));
            links[i].setAttribute('stroke-dashoffset', (-t * 30).toFixed(1));
          });
          reveal(bpEyeIn, t, GRID + 0.2, 0.7);
          wEls.forEach(({ at, w }) => {
            const sp = spring(t - (at - 0.1), { k: 260, c: 14 });
            tf(w, { y: (1 - sp) * 40, s: lerp(0.6, 1, sp), o: Math.min(1, seg(t, at - 0.1, 0.15)) });
          });
        }

        // Banjir kertas (bulatan mengembang dari tengah)
        const fl = E.inOutCubic(seg(t, T.end - 0.62, 0.62));
        flood.style.display = fl > 0 ? 'block' : 'none';
        flood.style.clipPath = `circle(${(fl * 1150).toFixed(1)}px at 960px 540px)`;
      },
    };
  },
};
