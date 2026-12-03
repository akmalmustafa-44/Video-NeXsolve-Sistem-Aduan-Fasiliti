// BABAK 6 — Langkah 3: Kitaran Tertutup (Closed-Loop), Bukti Gambar & Laporan CSI
// Rajah kitaran 5 nod -> mengecil jadi penunjuk peringkat -> bukti FM (bar muat naik, disahkan) ->
// kelulusan Munir Effendy (klik Tutup Kes) -> telefon pengadu (5 bintang) -> CSI + pembilang + bar.
import { el, css, tf, seg, E, spring, lerp, ICON, Cursor, cropShot } from '../lib.js';

const NODES = [
  { label: 'Aduan', icon: 'file' }, { label: 'Pembaikan', icon: 'wrench' }, { label: 'Bukti FM', icon: 'eye' },
  { label: 'Kelulusan', icon: 'check' }, { label: 'Penilaian', icon: 'star' },
];
const SVGNS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs, parent) => {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent.appendChild(e);
  return e;
};
const fmt = (v, d = 0) => v.toFixed(d);

export default {
  theme: 'dark',
  build({ root, b, img, preload }) {
    const T = {
      closed: b('closed'), selepas: b('Selepas'), memuat: b('memuat'), juruteknik: b('Juruteknik'),
      mengesahkan: b('mengesahkan'), eksekutif: b('Eksekutif'), munir: b('Munir'), butang: b('butang'), tutup: b('Tutup'),
      pengadu: b('Pengadu'), satu: b('satu'), lima: b('lima'), setiap: b('Setiap'), laporan: b('Laporan'),
      seratus: b('seratus'), purata: b('purata'), dua: b('dua'), aduan: b('aduan'), end: b.dur,
    };
    const PH_B = T.selepas - 0.2;      // ke fasa bukti
    const PH_K = T.eksekutif - 0.3;    // kelulusan
    const PH_P = T.pengadu - 0.35;     // telefon
    const PH_C = T.setiap - 0.3;       // CSI

    root.classList.add('bg-navy');
    el('div', 'full grid-dark', root);
    const badge = el('div', 'badge', root);
    badge.innerHTML = '<span class="num">LANGKAH 03</span><span class="txt">KITARAN TERTUTUP (CLOSED-LOOP) &amp; PENILAIAN CSI</span>';

    // ---------- Rajah kitaran ----------
    const loop = el('div', 'abs', root);
    css(loop, { left: '560px', top: '120px', width: '800px', height: '800px', transformOrigin: '400px 400px' });
    const svg = svgEl('svg', { viewBox: '0 0 800 800', width: 800, height: 800 }, loop);
    const R = 260, C = 400;
    svgEl('circle', { cx: C, cy: C, r: R, fill: 'none', stroke: 'rgba(0,173,181,.18)', 'stroke-width': 14 }, svg);
    const draw = svgEl('circle', { cx: C, cy: C, r: R, fill: 'none', stroke: 'url(#lg)', 'stroke-width': 6, 'stroke-linecap': 'round', transform: `rotate(-90 ${C} ${C})`, 'stroke-dasharray': 2 * Math.PI * R }, svg);
    const defs = svgEl('defs', {}, svg);
    const lg = svgEl('linearGradient', { id: 'lg', x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
    svgEl('stop', { offset: '0', 'stop-color': '#00adb5' }, lg);
    svgEl('stop', { offset: '1', 'stop-color': '#10b981' }, lg);
    const comet = svgEl('circle', { r: 11, fill: '#7ff3f8', style: 'filter: drop-shadow(0 0 10px #00adb5)' }, svg);
    const nodes = NODES.map((n, i) => {
      const a = (-90 + i * 72) * (Math.PI / 180);
      const x = C + R * Math.cos(a), y = C + R * Math.sin(a);
      const d = el('div', 'abs center', loop);
      css(d, { left: x - 58 + 'px', top: y - 58 + 'px', width: '116px', height: '116px', borderRadius: '50%', background: '#0f2c59', border: '3px solid rgba(0,173,181,.55)', color: '#7ff3f8', boxShadow: '0 16px 40px rgba(0,0,0,.4)' });
      d.innerHTML = ICON[n.icon];
      css(d.firstChild, { width: '50px', height: '50px' });
      const lb = el('div', 'abs', loop);
      css(lb, { left: x - 120 + 'px', width: '240px', textAlign: 'center', top: y + (Math.sin(a) > 0.5 ? 66 : -112) + 'px', fontSize: '30px', fontWeight: 800 });
      if (Math.sin(a) <= 0.5 && Math.sin(a) > -0.5) css(lb, { top: y + 66 + 'px' });
      lb.textContent = n.label;
      return { d, lb };
    });
    const mid = el('div', 'abs center', loop);
    css(mid, { left: '250px', top: '330px', width: '300px', height: '140px', flexDirection: 'column', gap: '8px' });
    mid.innerHTML = `<div style="width:56px;height:56px;color:#10b981">${ICON.loop}</div><div class="mono" style="font-size:28px;font-weight:700;letter-spacing:.1em">CLOSED-LOOP</div>`;

    // ---------- Bukti FM ----------
    const BS = 1.7;
    const B = cropShot(root, img('bukti'), [512, 366], [1, 3, 502, 354], BS, preload);
    const bukti = B.box;
    css(bukti, { left: 1200 - B.w / 2 + 'px', top: '160px' });
    const up = el('div', 'abs glass-dark', root);
    css(up, { left: '1080px', top: '735px', width: '680px', height: '128px', display: 'flex', alignItems: 'center', gap: '22px', padding: '0 28px' });
    up.innerHTML = `<div style="width:64px;height:64px;border-radius:16px;background:rgba(0,173,181,.18);color:#7ff3f8;display:flex;align-items:center;justify-content:center;flex:none">${ICON.file}</div>
      <div style="flex:1"><div style="display:flex;justify-content:space-between"><span class="mono" style="font-size:21px;font-weight:700">bukti_pembaikan_FM.jpg</span><span class="mono pct" style="font-size:21px;color:#7ff3f8">0%</span></div>
      <div style="height:10px;border-radius:5px;background:rgba(255,255,255,.1);margin-top:12px;overflow:hidden"><div class="bar" style="height:100%;width:100%;background:linear-gradient(90deg,#00adb5,#10b981);transform-origin:left center"></div></div>
      <div class="st" style="font-size:18px;font-weight:600;color:rgba(255,255,255,.7);margin-top:10px">Memuat naik…</div></div>`;
    css(up.firstElementChild.firstElementChild, { width: '36px', height: '36px' });
    const upPct = up.querySelector('.pct'), upBar = up.querySelector('.bar'), upSt = up.querySelector('.st');
    const ok = el('div', 'abs pill', root);
    css(ok, { left: '1440px', top: '690px', background: '#10b981', color: '#fff', fontSize: '22px', boxShadow: '0 12px 36px rgba(16,185,129,.55)' });
    ok.innerHTML = ICON.check + '<span>100% Disahkan</span>';

    // ---------- Kelulusan ----------
    const KS = 1.7, KY = 190;
    const K = cropShot(root, img('kelulusan'), [532, 353], [10, 7, 510, 336], KS, preload);
    const kel = K.box, KX = 1200 - K.w / 2;
    const kx = (x) => KX + (x - K.ox) * KS, ky = (y) => KY + (y - K.oy) * KS;
    css(kel, { left: KX + 'px', top: KY + 'px' });
    const btnGlow = el('div', 'abs', kel);
    css(btnGlow, { left: (254 - K.ox) * KS + 'px', top: (292 - K.oy) * KS + 'px', width: 244 * KS + 'px', height: 33 * KS + 'px', borderRadius: '8px', boxShadow: '0 0 0 4px #10b981, 0 0 40px #10b981' });
    const who = el('div', 'abs pill', root);
    css(who, { left: KX + 'px', top: '118px', background: 'rgba(15,44,89,.9)', border: '1px solid rgba(255,255,255,.2)', fontSize: '22px' });
    who.innerHTML = '<span style="width:36px;height:36px;border-radius:50%;background:#2563eb;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800">ME</span>Munir Effendy <span style="color:rgba(255,255,255,.6);font-weight:600">· Eksekutif Fasiliti</span>';
    const toast = el('div', 'abs pill', root);
    css(toast, { left: '1200px', top: '790px', background: 'rgba(16,185,129,.16)', border: '1px solid #10b981', color: '#a7f3d0', fontSize: '22px' });
    toast.innerHTML = ICON.check + '<span>Kes <b class="mono" style="color:#fff">#2026-178</b> ditutup · E-mel auto dihantar</span>';
    const cursor = new Cursor(root, '#10b981');

    // ---------- Telefon pengadu ----------
    const phone = el('div', 'abs', root);
    css(phone, { left: '1010px', top: '140px', width: '390px', height: '780px', borderRadius: '56px', background: '#05070c', padding: '14px', boxShadow: '0 50px 120px rgba(0,0,0,.6), 0 0 0 2px rgba(255,255,255,.12)' });
    const scr = el('div', '', phone);
    css(scr, { width: '100%', height: '100%', borderRadius: '44px', background: 'linear-gradient(180deg,#f8fafc,#e2e8f0)', overflow: 'hidden', color: '#0f172a', position: 'relative' });
    scr.innerHTML = `<div style="height:44px;display:flex;justify-content:space-between;align-items:center;padding:0 30px;font-size:16px;font-weight:700" class="mono"><span>10:42</span><span>5G ▮▮▮</span></div>
      <div style="padding:10px 24px 0;font-size:30px;font-weight:800">Peti Masuk</div>
      <div class="card" style="margin:18px 16px 0;background:#fff;border-radius:22px;padding:20px;box-shadow:0 14px 34px rgba(15,23,42,.14)">
        <div style="display:flex;gap:12px;align-items:center"><div style="width:46px;height:46px;border-radius:14px;background:#0f2c59;color:#7ff3f8;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px">NX</div>
        <div><div style="font-size:18px;font-weight:800">NeXsolve</div><div class="mono" style="font-size:13px;color:#64748b">noreply · baru sahaja</div></div></div>
        <div style="margin-top:16px;font-size:21px;font-weight:800;display:flex;gap:8px;align-items:center"><span style="width:24px;height:24px;color:#10b981;display:inline-flex">${ICON.check}</span>Aduan #2026-178 Selesai</div>
        <div style="margin-top:8px;font-size:16px;font-weight:600;color:#475569;line-height:1.45">Kerja pembaikan telah disahkan selesai. Sila nilai perkhidmatan kami:</div>
        <div class="stars" style="display:flex;justify-content:space-between;margin-top:18px"></div>
        <div class="rate mono" style="margin-top:14px;text-align:center;font-size:17px;font-weight:700;color:#b45309">Penilaian anda: 5 / 5</div>
      </div>`;
    const starRow = scr.querySelector('.stars'), rate = scr.querySelector('.rate');
    const stars = [0, 1, 2, 3, 4].map(() => {
      const s = el('div', '', starRow);
      css(s, { width: '52px', height: '52px', color: '#cbd5e1', position: 'relative' });
      s.innerHTML = ICON.star;
      const g = el('div', 'full', s);
      g.innerHTML = ICON.star;
      css(g, { color: '#f59e0b', filter: 'drop-shadow(0 0 10px rgba(245,158,11,.9))' });
      return g;
    });

    // ---------- CSI ----------
    const csiWrap = el('div', 'full', root);
    css(csiWrap, { perspective: '1800px' });
    const csi = cropShot(csiWrap, img('csi'), [935, 617], [15, 12, 915, 596], 1, preload).box;
    css(csi, { left: '125px', top: '182px' });
    const card = (top, color, label, sub) => {
      const c = el('div', 'abs glass-dark', root);
      css(c, { left: '1110px', top: top + 'px', width: '700px', height: '124px', display: 'flex', alignItems: 'center', gap: '26px', padding: '0 32px' });
      c.innerHTML = `<div class="num mono" style="font-size:58px;font-weight:700;color:${color};min-width:250px;display:flex;align-items:baseline;gap:10px"></div>
        <div><div style="font-size:26px;font-weight:800">${label}</div><div style="font-size:18px;font-weight:600;color:rgba(255,255,255,.6);margin-top:4px">${sub}</div></div>`;
      return { c, num: c.querySelector('.num') };
    };
    const c1 = card(170, '#10b981', 'Tahap Kepuasan Positif', 'Skor 3 hingga 5 bintang');
    const c2 = card(310, '#f59e0b', 'Purata Skor Bintang', 'Daripada 220 aduan dinilai');
    const c3 = card(450, '#00adb5', 'Aduan Dinilai', 'Kes selesai dengan penilaian');
    const race = el('div', 'abs glass-dark', root);
    css(race, { left: '1110px', top: '594px', width: '700px', height: '300px', padding: '26px 32px' });
    race.innerHTML = '<div style="font-size:22px;font-weight:800;margin-bottom:18px">Pecahan Penilaian Bintang</div>';
    const ROWS = [[5, 131, 59.5], [4, 45, 20.5], [3, 44, 20.0]];
    const rows = ROWS.map(([n, c, p]) => {
      const r = el('div', '', race);
      css(r, { display: 'flex', alignItems: 'center', gap: '16px', marginTop: '14px' });
      r.innerHTML = `<div class="mono" style="width:70px;font-size:22px;font-weight:700;color:#fbbf24;display:flex;align-items:center;gap:4px">${n}<span style="width:20px;height:20px;display:inline-flex">${ICON.star}</span></div>
        <div style="flex:1;height:22px;border-radius:11px;background:rgba(255,255,255,.08);overflow:hidden"><div class="f" style="height:100%;width:${(p / 59.5) * 100}%;border-radius:11px;background:linear-gradient(90deg,#f59e0b,#fbbf24);transform-origin:left center;box-shadow:0 0 18px rgba(245,158,11,.6)"></div></div>
        <div class="mono v" style="width:170px;text-align:right;font-size:20px;font-weight:700"></div>`;
      return { f: r.querySelector('.f'), v: r.querySelector('.v'), c, p };
    });

    return {
      render(t) {
        tf(badge, { o: E.outCubic(seg(t, 0.1, 0.5)), x: (1 - E.outCubic(seg(t, 0.1, 0.6))) * -30 });

        // Rajah kitaran: lukis, nod pop, kemudian mengecil ke kiri sebagai penunjuk peringkat
        const dp = E.inOutCubic(seg(t, 0.2, 2.2));
        draw.setAttribute('stroke-dashoffset', ((1 - dp) * 2 * Math.PI * R).toFixed(1));
        const ca = -Math.PI / 2 + t * 1.6;
        comet.setAttribute('cx', (C + R * Math.cos(ca)).toFixed(2));
        comet.setAttribute('cy', (C + R * Math.sin(ca)).toFixed(2));
        comet.setAttribute('opacity', Math.min(1, seg(t, 2.2, 0.4)).toFixed(3));
        const shrink = E.inOutCubic(seg(t, PH_B - 0.2, 0.9));
        const gone = E.inCubic(seg(t, PH_C - 0.2, 0.5));
        tf(loop, { x: lerp(0, -440, shrink), y: lerp(0, 60, shrink), s: lerp(1, 0.52, shrink), o: Math.min(1, seg(t, 0, 0.4)) * (1 - gone) });
        const stage = t < PH_B ? -1 : t < PH_K ? 2 : t < PH_P ? 3 : 4;
        nodes.forEach((n, i) => {
          const p = spring(t - (0.3 + i * 0.32), { k: 230, c: 15 });
          const act = i === stage ? 1 : 0;
          const done = stage >= 0 && i < stage ? 1 : 0;
          tf(n.d, { s: lerp(0.3, 1, p) * (1 + act * 0.12), o: Math.min(1, seg(t, 0.3 + i * 0.32, 0.2)) });
          n.d.style.borderColor = act ? '#10b981' : done ? 'rgba(16,185,129,.8)' : 'rgba(0,173,181,.55)';
          n.d.style.background = act ? '#065f46' : '#0f2c59';
          n.d.style.boxShadow = act ? '0 0 50px rgba(16,185,129,.8)' : '0 16px 40px rgba(0,0,0,.4)';
          tf(n.lb, { o: Math.min(1, seg(t, 0.5 + i * 0.32, 0.3)) * (stage < 0 || act || done ? 1 : 0.45) });
        });
        tf(mid, { s: lerp(0.6, 1, spring(t - (T.closed - 0.4), { k: 200, c: 14 })), o: Math.min(1, seg(t, T.closed - 0.4, 0.3)) });

        // Bukti FM + bar muat naik + disahkan
        const bIn = spring(t - PH_B, { k: 160, c: 16 });
        const bOut = E.inCubic(seg(t, PH_K - 0.2, 0.5));
        tf(bukti, { y: (1 - bIn) * 70, s: lerp(0.86, 1, bIn), x: -bOut * 500, o: Math.min(1, seg(t, PH_B, 0.25)) * (1 - bOut) });
        const upP = spring(t - (T.memuat - 0.4), { k: 200, c: 16 });
        tf(up, { x: (1 - upP) * 80 - bOut * 500, o: Math.min(1, seg(t, T.memuat - 0.4, 0.25)) * (1 - bOut) });
        const pr = E.inOutCubic(seg(t, T.memuat, 2.6));
        upBar.style.transform = `scaleX(${pr.toFixed(4)})`;
        upPct.textContent = Math.round(pr * 100) + '%';
        upSt.textContent = t < T.memuat + 2.6 ? 'Memuat naik…' : t < T.mengesahkan - 0.1 ? 'Dimuat naik · menunggu pengesahan juruteknik penilai' : 'Disahkan oleh Juruteknik Penilai';
        upSt.style.color = t >= T.mengesahkan - 0.1 ? '#6ee7b7' : 'rgba(255,255,255,.7)';
        const okP = spring(t - (T.mengesahkan - 0.1), { k: 260, c: 13 });
        tf(ok, { s: lerp(0.3, 1, okP), o: Math.min(1, seg(t, T.mengesahkan - 0.1, 0.15)) * (1 - bOut) });

        // Kelulusan + klik Tutup Kes
        const kIn = spring(t - PH_K, { k: 160, c: 16 });
        const kOut = E.inCubic(seg(t, PH_P - 0.25, 0.5));
        tf(kel, { x: (1 - kIn) * 500 - kOut * 520, ry: (1 - kIn) * -20, o: Math.min(1, seg(t, PH_K, 0.3)) * (1 - kOut) });
        const wP = spring(t - (T.munir - 0.15), { k: 230, c: 15 });
        tf(who, { y: (1 - wP) * -20, o: Math.min(1, seg(t, T.munir - 0.15, 0.2)) * (1 - kOut) });
        const btn = { x: kx(376), y: ky(309) };
        cursor.render(t, [
          { t: T.munir, x: 1650, y: 960 }, { t: T.tutup - 0.15, x: btn.x + 20, y: btn.y + 6 }, { t: T.tutup + 1, x: btn.x + 20, y: btn.y + 6 },
        ], [T.tutup], Math.min(seg(t, T.munir, 0.3), 1 - seg(t, PH_P - 0.6, 0.3)));
        tf(btnGlow, { o: E.outCubic(seg(t, T.butang - 0.2, 0.3)) * (0.6 + 0.4 * Math.sin(t * 8)) * (1 - seg(t, T.tutup + 0.8, 0.4)) });
        const tP = spring(t - (T.tutup + 0.45), { k: 220, c: 15 });
        tf(toast, { x: -toast.offsetWidth / 2, y: (1 - tP) * 30, o: Math.min(1, seg(t, T.tutup + 0.45, 0.2)) * (1 - kOut) });

        // Telefon + 5 bintang
        const pIn = spring(t - PH_P, { k: 150, c: 15 });
        const pOut = E.inCubic(seg(t, PH_C - 0.1, 0.5));
        tf(phone, { y: (1 - pIn) * 260 - pOut * 120, s: lerp(0.9, 1, pIn) * lerp(1, 0.8, pOut), o: Math.min(1, seg(t, PH_P, 0.25)) * (1 - pOut) });
        stars.forEach((g, i) => {
          const st = T.satu + i * 0.17;
          const sp = spring(t - st, { k: 320, c: 14 });
          tf(g, { s: lerp(0.2, 1, sp), r: (1 - sp) * -40, o: Math.min(1, seg(t, st, 0.08)) });
        });
        tf(rate, { o: E.outCubic(seg(t, T.lima + 0.4, 0.3)) });

        // CSI: tangkapan skrin + pembilang + bar
        const cIn = spring(t - PH_C, { k: 150, c: 16 });
        tf(csi, { x: (1 - cIn) * -200, ry: lerp(-24, 6, cIn), o: Math.min(1, seg(t, PH_C, 0.3)) });
        [[c1, T.seratus - 0.3], [c2, T.purata - 0.3], [c3, T.dua - 0.3]].forEach(([k, st]) => {
          const p = spring(t - st, { k: 200, c: 15 });
          tf(k.c, { x: (1 - p) * 90, o: Math.min(1, seg(t, st, 0.2)) });
        });
        const n1 = E.outCubic(seg(t, T.seratus - 0.2, 1.1)) * 100;
        c1.num.innerHTML = `${fmt(n1)}<span style="font-size:34px">%</span>`;
        const n2 = E.outCubic(seg(t, T.purata - 0.2, 1.1)) * 4.4;
        c2.num.innerHTML = `<span style="width:46px;height:46px;display:inline-flex;align-self:center">${ICON.star}</span>${fmt(n2, 1)}<span style="font-size:26px;color:rgba(255,255,255,.55)">/ 5.0</span>`;
        const n3 = E.outCubic(seg(t, T.dua - 0.2, 1.1)) * 220;
        c3.num.textContent = fmt(n3);
        const rIn = spring(t - (T.purata - 0.3), { k: 180, c: 16 });
        tf(race, { y: (1 - rIn) * 60, o: Math.min(1, seg(t, T.purata - 0.3, 0.25)) });
        rows.forEach((r, i) => {
          const g = E.outQuint(seg(t, T.purata + i * 0.15, 1.3));
          r.f.style.transform = `scaleX(${g.toFixed(4)})`;
          r.v.textContent = `${Math.round(r.c * g)} · ${(r.p * g).toFixed(1)}%`;
        });
      },
    };
  },
};
