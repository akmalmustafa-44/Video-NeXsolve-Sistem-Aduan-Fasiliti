// BABAK 5 — Langkah 2: Pusat Kawalan Admin, Meter Odometer SLA & Agihan
// Banjir mengecut ke tetingkap pelayar -> log masuk munir_exec -> dashboard ->
// zum kamera ke 7 meter SLA (jarum SVG ber-spring + kiraan) -> aliran 5 peringkat ->
// popup agihan (Faiz Afnan) -> 3 gred SLA -> notifikasi E-mel & WhatsApp.
import { el, css, tf, seg, E, spring, lerp, maskText, reveal, ICON, Cursor, piiBlur } from '../lib.js';

// Kedudukan pangsi jarum dalam piksel dashboard.png (1895x993)
const GAUGES = [
  { name: 'SSM', v: 99, x: 248, y: 252 }, { name: 'MyIPO', v: 100, x: 712, y: 252 },
  { name: 'JPPH', v: 100, x: 1177, y: 252 }, { name: 'JANM', v: 100, x: 1641, y: 252 },
  { name: 'Mufti', v: 100, x: 480, y: 433 }, { name: 'Koperasi SSM', v: 100, x: 945, y: 433 },
  { name: 'Orang Awam', v: 100, x: 1409, y: 433 },
];
const BX = 240, BY = 150, BW = 1440, BAR = 44, CW = 1440, CH = 755; // tetingkap pelayar
const KX = CW / 1895, KY = CH / 993;
const SVGNS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs, parent) => {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent.appendChild(e);
  return e;
};
// titik dashboard -> koordinat pentas (tanpa kamera)
const D = (dx, dy) => ({ x: BX + dx * KX, y: BY + BAR + dy * KY });
// titik login.png (1915x998) -> koordinat kandungan
const L = (lx, ly) => ({ x: lx * (CW / 1915), y: ly * (CH / 998) });

export default {
  theme: 'dark',
  build({ root, b, img, preload }) {
    const T = {
      pusat: b('Pusat'), pegawai: b('Pegawai'), log: b('log'), masuk: b('masuk'), keunikan: b('Keunikan'),
      meter: b('meter'), sembilan: b('sembilan'), seratus: b('seratus'), setiap: b('Setiap'), lima: b('lima'),
      melalui: b('Melalui'), faiz: b('Faiz'), menetapkan: b('menetapkan'), keutamaan: b('Keutamaan'),
      tinggi: b('Tinggi'), sederhana: b('Sederhana'), rendah: b('Rendah'), notifikasi: b('Notifikasi'),
      emel: b('e-mel'), wa: b('WhatsApp'), end: b.dur,
    };

    root.classList.add('bg-navy');
    el('div', 'full grid-dark', root);

    // ---------- Dunia (kamera) ----------
    const world = el('div', 'full', root);
    world.style.transformOrigin = '0 0';
    const browser = el('div', 'browser', world);
    css(browser, { left: BX + 'px', top: BY + 'px', width: BW + 'px' });
    const bar = el('div', 'bar', browser);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c) => css(el('span', 'dot', bar), { background: c }));
    const url = el('div', 'url', bar);
    url.innerHTML = ICON.lock + '<span>nexsolve.my/admin/login</span>';
    const urlText = url.lastChild;
    const content = el('div', 'content', browser);
    css(content, { width: CW + 'px', height: CH + 'px' });

    const loginImg = el('img', 'full', content); loginImg.src = img('login'); preload.push(loginImg);
    // medan nama pengguna & kata laluan (ditaip)
    const uf = L(812, 479), pf = L(812, 557);
    const user = el('div', 'abs', content);
    css(user, { left: uf.x + 'px', top: uf.y + 'px', width: '170px', height: '18px', background: '#fff', fontSize: '12.5px', fontWeight: 600, color: '#0f172a', lineHeight: '18px' });
    const pass = el('div', 'abs mono', content);
    css(pass, { left: pf.x + 'px', top: pf.y + 'px', width: '150px', height: '18px', background: '#fff', fontSize: '12px', color: '#0f172a', lineHeight: '18px', letterSpacing: '1px' });

    const dashBox = el('div', 'full', content);
    const dash = el('img', 'full', dashBox); dash.src = img('dashboard'); preload.push(dash);
    piiBlur(dashBox, [[1182, 630, 1345, 993]], 1895, 993); // telefon & e-mel pengadu
    const svg = svgEl('svg', { viewBox: '0 0 1895 993', preserveAspectRatio: 'none', class: 'full' }, content);
    const gs = GAUGES.map((g) => {
      const grp = svgEl('g', {}, svg);
      svgEl('rect', { x: g.x - 10, y: g.y - 8, width: 56, height: 17, fill: '#f9fbfc' }, grp); // tutup jarum asal
      svgEl('rect', { x: g.x - 26, y: g.y - 30, width: 52, height: 20, fill: '#f9fbfc' }, grp); // tutup % asal
      const ring = svgEl('circle', { cx: g.x, cy: g.y - 18, r: 72, fill: 'none', stroke: '#10b981', 'stroke-width': 4 }, grp);
      const txt = svgEl('text', { x: g.x, y: g.y - 14, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: '#1e293b', 'font-family': 'JetBrains Mono' }, grp);
      const needle = svgEl('g', {}, grp);
      svgEl('line', { x1: 0, y1: 0, x2: 44, y2: 0, stroke: '#00adb5', 'stroke-width': 10, 'stroke-linecap': 'round', opacity: 0.35, style: 'filter: blur(3px)' }, needle);
      svgEl('line', { x1: -6, y1: 0, x2: 44, y2: 0, stroke: '#0f2c59', 'stroke-width': 4.5, 'stroke-linecap': 'round' }, needle);
      svgEl('circle', { cx: g.x, cy: g.y, r: 7.5, fill: '#0f2c59' }, grp);
      svgEl('circle', { cx: g.x, cy: g.y, r: 2.8, fill: '#fff' }, grp);
      const tag = svgEl('g', {}, grp);
      const label = `${g.name === 'Orang Awam' ? 'Awam' : g.name.split(' ')[0]} ${g.v}%`;
      const tw = 24 + label.length * 9.4;
      svgEl('rect', { x: g.x + 80, y: g.y - 68, width: tw, height: 30, rx: 15, fill: g.v < 100 ? '#f59e0b' : '#10b981' }, tag);
      const tt = svgEl('text', { x: g.x + 80 + tw / 2, y: g.y - 47.5, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: '#fff', 'font-family': 'JetBrains Mono' }, tag);
      tt.textContent = label;
      return { g, ring, txt, needle, tag };
    });
    const cursorW = new Cursor(content);

    // ---------- Lapisan pentas (tanpa kamera) ----------
    const badge = el('div', 'badge', root);
    badge.innerHTML = '<span class="num">LANGKAH 02</span><span class="txt">PUSAT KAWALAN ADMIN, ODOMETER SLA &amp; AGIHAN</span>';

    const access = el('div', 'abs pill', root);
    css(access, { left: '960px', top: '108px', background: 'rgba(16,185,129,.16)', border: '1px solid rgba(16,185,129,.6)', color: '#6ee7b7', fontSize: '20px' });
    access.innerHTML = ICON.check + '<span>AKSES DISAHKAN</span><span class="mono" style="color:#fff">munir_exec</span><span class="mono" style="background:#2563eb;color:#fff;border-radius:6px;padding:2px 8px;font-size:15px">EXECUTIVE</span>';

    const dim = el('div', 'full', root);
    css(dim, { background: 'rgba(5,8,15,.62)', backdropFilter: 'blur(3px)' });
    root.appendChild(badge); // lencana kekal terang di atas lapisan malap

    // Modal aliran kemajuan
    const PH = 800, PS = PH / 931, PW = 807 * PS;
    const prog = el('div', 'abs shot', root);
    css(prog, { left: 960 - PW / 2 + 'px', top: '150px', width: PW + 'px', height: PH + 'px' });
    const progImg = el('img', '', prog); progImg.src = img('progress'); preload.push(progImg);
    const stepY = [372, 439, 506, 574, 742];
    const steps = stepY.map((y, i) => {
      const r = el('div', 'abs', prog);
      css(r, { left: 14 * PS + 'px', top: (y - 33) * PS + 'px', width: 620 * PS + 'px', height: 62 * PS + 'px', borderRadius: '12px', border: `3px solid ${i === 3 ? '#2563eb' : '#10b981'}`, background: i === 3 ? 'rgba(37,99,235,.08)' : 'rgba(16,185,129,.08)', boxShadow: `0 0 24px ${i === 3 ? 'rgba(37,99,235,.55)' : 'rgba(16,185,129,.5)'}` });
      return r;
    });
    const ticket = el('div', 'abs pill mono', root);
    css(ticket, { left: 960 + PW / 2 + 28 + 'px', top: '170px', background: 'rgba(0,173,181,.15)', border: '1px solid rgba(0,173,181,.7)', color: '#7ff3f8', fontSize: '22px' });
    ticket.textContent = 'TIKET #2026-178';
    const fiveLbl = el('div', 'abs', root);
    css(fiveLbl, { left: 960 + PW / 2 + 28 + 'px', top: '236px', fontSize: '44px', fontWeight: 800, lineHeight: 1.1 });
    const five1 = maskText(fiveLbl, '5 Peringkat');
    el('br', '', fiveLbl);
    const five2 = maskText(fiveLbl, 'Aliran Telus');
    five2.style.color = 'var(--emerald)';

    // Modal agih tugas -> agih + SLA (morf bekas)
    const AS = 1.55;
    const agih = el('div', 'abs shot', root);
    css(agih, { left: 960 - (517 * AS) / 2 - 140 + 'px', top: '250px', width: 517 * AS + 'px', height: 343 * AS + 'px' });
    const agihImg = el('img', '', agih); agihImg.src = img('agih'); preload.push(agihImg);
    const agihSla = el('div', 'abs shot', root);
    css(agihSla, { left: 960 - (533 * AS) / 2 - 140 + 'px', top: '222px', width: 533 * AS + 'px', height: 384 * AS + 'px' });
    const slaImg = el('img', '', agihSla); slaImg.src = img('agihSla'); preload.push(slaImg);
    const faizPatch = (parent, x, y, w, h) => {
      const p = el('div', 'abs', parent);
      css(p, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', background: '#fff', display: 'flex', alignItems: 'center', gap: '12px', paddingLeft: '10px', fontSize: '22px', fontWeight: 700, color: '#0f172a', borderRadius: '6px' });
      p.innerHTML = '<span style="width:32px;height:32px;border-radius:50%;background:#00adb5;color:#fff;font-size:14px;display:flex;align-items:center;justify-content:center;font-weight:800">FA</span>Faiz Afnan <span style="font-weight:600;color:#64748b;font-size:18px">· Juruteknik Bertugas</span>';
      return p;
    };
    const faiz1 = faizPatch(agih, 34 * AS, 116 * AS, 420 * AS, 25 * AS);
    const faizGlow = el('div', 'abs', agih);
    css(faizGlow, { left: 29 * AS + 'px', top: 113 * AS + 'px', width: 451 * AS + 'px', height: 31 * AS + 'px', borderRadius: '8px', border: '3px solid #00adb5', boxShadow: '0 0 22px rgba(0,173,181,.7)' });
    faizPatch(agihSla, 42 * AS, 125 * AS, 420 * AS, 25 * AS);
    const TIERS = [
      { y: 255, h: 35, c: '#ef4444', t: 'tinggi', label: 'High Priority', d: '1 Jam' },
      { y: 293, h: 34, c: '#f59e0b', t: 'sederhana', label: 'Medium Priority', d: '2 Hari' },
      { y: 330, h: 33, c: '#2563eb', t: 'rendah', label: 'Low Priority', d: '5 Hari' },
    ];
    const tiers = TIERS.map((tr) => {
      const hl = el('div', 'abs', agihSla);
      css(hl, { left: 38 * AS + 'px', top: tr.y * AS + 'px', width: 449 * AS + 'px', height: tr.h * AS + 'px', borderRadius: '6px', border: `3px solid ${tr.c}`, boxShadow: `0 0 26px ${tr.c}` });
      const pill = el('div', 'abs pill', root);
      css(pill, { left: '1300px', top: 222 + (tr.y + tr.h / 2) * AS - 30 + 'px', height: '60px', background: 'rgba(9,13,22,.85)', border: `2px solid ${tr.c}`, fontSize: '24px', boxShadow: `0 0 30px ${tr.c}66` });
      pill.innerHTML = `<span style="width:16px;height:16px;border-radius:50%;background:${tr.c};box-shadow:0 0 12px ${tr.c}"></span>${tr.label}<span class="mono" style="color:${tr.c};font-weight:700">${tr.d}</span>`;
      return { hl, pill, tr };
    });
    const cursorS = new Cursor(root);

    // Notifikasi dwi-saluran
    const notif = (top, color, icon, title, line, who) => {
      const n = el('div', 'abs glass-dark', root);
      css(n, { left: '1130px', top: top + 'px', width: '640px', height: '150px', display: 'flex', alignItems: 'center', gap: '24px', padding: '0 30px' });
      n.innerHTML = `<div style="width:76px;height:76px;border-radius:22px;background:${color};display:flex;align-items:center;justify-content:center;flex:none;box-shadow:0 0 30px ${color}88">${icon}</div>
        <div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:26px;font-weight:800">${title}</span><span class="mono" style="font-size:15px;color:rgba(255,255,255,.55)">baru sahaja</span></div>
        <div style="font-size:20px;font-weight:600;color:rgba(255,255,255,.8);margin-top:6px">${line}</div>
        <div class="mono" style="font-size:16px;color:${color};margin-top:6px">${who}</div></div>`;
      const ic = n.firstElementChild.firstElementChild;
      css(ic, { width: '42px', height: '42px', color: '#fff' });
      const ring = el('div', 'ripple', root);
      css(ring, { width: '76px', height: '76px', borderColor: color, left: '1160px', top: top + 37 + 'px' });
      return { n, ring };
    };
    const mail = notif(300, '#2563eb', ICON.mail, 'E-mel Rasmi', 'Tugasan baharu #2026-178 · Tandas Lelaki Tingkat 9', 'kepada: Faiz Afnan');
    const wa = notif(490, '#22c55e', ICON.chat, 'WhatsApp Juruteknik', 'Agihan #2026-178 · SLA Medium (2 Hari)', 'Faiz Afnan · tindakan segera');
    const dots = [0, 1, 2, 3, 4, 5].map(() => {
      const d = el('div', 'abs', root);
      css(d, { width: '14px', height: '14px', borderRadius: '50%', background: '#7ff3f8', boxShadow: '0 0 16px #00adb5, 0 0 4px #fff' });
      return d;
    });

    // Banjir mengecut (masuk babak)
    const flood = el('div', 'full', root);
    css(flood, { background: 'linear-gradient(135deg,#00adb5,#10b981)' });

    // Kamera: titik (cx,cy) pentas diletak di tengah skrin pada skala s
    const cam = (s, cx, cy) => `translate(${(960 - cx * s).toFixed(2)}px,${(540 - cy * s).toFixed(2)}px) scale(${s.toFixed(4)})`;
    const loginC = { x: BX + L(960, 470).x, y: BY + BAR + L(960, 470).y };
    const gaugeC = D(948, 300);

    return {
      render(t) {
        // Masuk: banjir mengecut ke dalam tetingkap
        const f = E.inOutExpo(seg(t, 0, 0.95));
        flood.style.clipPath = `circle(${((1 - f) * 2300).toFixed(1)}px at 960px 560px)`;
        flood.style.visibility = f >= 1 ? 'hidden' : 'visible';
        const bp = spring(t - 0.25, { k: 160, c: 16 });
        tf(badge, { o: E.outCubic(seg(t, 0.4, 0.5)), x: (1 - E.outCubic(seg(t, 0.4, 0.6))) * -30 });

        // Kamera
        const zLogin = E.inOutCubic(seg(t, T.pegawai - 1.4, 1.3)) * (1 - E.inOutCubic(seg(t, T.masuk + 0.1, 0.9)));
        const zG = E.inOutCubic(seg(t, T.keunikan - 0.2, 1.4)) * (1 - E.inOutCubic(seg(t, T.setiap - 0.6, 0.9)));
        let s = 1, cx = 960, cy = 540;
        if (zLogin > 0) { s = lerp(1, 1.75, zLogin); cx = lerp(960, loginC.x, zLogin); cy = lerp(540, loginC.y, zLogin); }
        if (zG > 0) { s = lerp(1, 1.32, zG); cx = lerp(960, gaugeC.x, zG); cy = lerp(540, gaugeC.y, zG); }
        const entryS = lerp(0.88, 1, bp);
        world.style.transform = cam(s * entryS, cx, cy);

        // Log masuk: taip nama pengguna + kata laluan, klik Log Masuk
        const typed = 'munir_exec';
        const nU = Math.floor(seg(t, T.pegawai + 0.1, 1.0) * typed.length);
        user.textContent = typed.slice(0, nU) + (t > T.pegawai - 0.2 && t < T.log && Math.floor(t * 3) % 2 === 0 && nU < typed.length ? '|' : '');
        user.style.visibility = t > T.pegawai - 0.2 ? 'visible' : 'hidden';
        const nP = Math.floor(seg(t, T.pegawai + 1.15, 0.5) * 10);
        pass.textContent = '•'.repeat(nP);
        pass.style.visibility = nP > 0 ? 'visible' : 'hidden';
        const lUser = L(900, 490), lBtn = L(960, 668);
        cursorW.render(t, [
          { t: T.pusat, x: lUser.x + 260, y: lUser.y + 200 }, { t: T.pegawai - 0.3, x: lUser.x, y: lUser.y },
          { t: T.log - 0.4, x: lUser.x, y: lUser.y }, { t: T.log - 0.05, x: lBtn.x, y: lBtn.y },
        ], [T.pegawai - 0.25, T.log], Math.min(seg(t, T.pusat, 0.3), 1 - seg(t, T.masuk + 0.2, 0.3)));
        const sw = E.inOutCubic(seg(t, T.masuk, 0.6));
        tf(loginImg, { s: 1 + sw * 0.04, o: 1 - sw });
        tf(user, { o: 1 - sw }); tf(pass, { o: 1 - sw });
        tf(dashBox, { s: lerp(0.96, 1, sw), o: sw });
        svg.style.opacity = sw.toFixed(3);
        urlText.textContent = sw > 0.5 ? 'nexsolve.my/admin/dashboard' : 'nexsolve.my/admin/login';
        const ap = spring(t - T.masuk, { k: 230, c: 15 });
        tf(access, { x: -access.offsetWidth / 2, y: (1 - ap) * -20, s: lerp(0.6, 1, ap), o: Math.min(1, seg(t, T.masuk, 0.2)) * (1 - seg(t, T.keunikan - 0.6, 0.4)) });

        // Jarum meter SLA: sapuan spring dengan lantunan, kiraan peratus
        gs.forEach((k, i) => {
          const st = T.meter - 0.35 + i * 0.16;
          const sp = spring(t - st, { k: 60, c: 6.2 });
          const pct = Math.min(k.g.v * sp, 104);
          const ang = 180 + (pct / 100) * 180;
          k.needle.setAttribute('transform', `translate(${k.g.x} ${k.g.y}) rotate(${ang.toFixed(2)})`);
          k.txt.textContent = Math.round(Math.min(k.g.v, k.g.v * Math.min(1, sp))) + '%';
          const hiT = k.g.v < 100 ? T.sembilan - 0.1 : T.seratus - 0.1 + (i - 1) * 0.08;
          const hp = seg(t, hiT, 0.5);
          const pulse = 0.55 + 0.45 * Math.sin((t - hiT) * 5);
          k.ring.setAttribute('stroke', k.g.v < 100 ? '#f59e0b' : '#10b981');
          k.ring.setAttribute('opacity', (E.outCubic(hp) * pulse * (1 - seg(t, T.setiap - 0.6, 0.4))).toFixed(3));
          k.ring.setAttribute('r', (60 + 12 * E.outBack(hp)).toFixed(2));
          const tp = spring(t - hiT, { k: 240, c: 15 });
          k.tag.setAttribute('opacity', Math.min(1, seg(t, hiT, 0.15)).toFixed(3));
          k.tag.setAttribute('transform', `translate(0 ${((1 - tp) * 14).toFixed(2)})`);
        });

        // Modal aliran kemajuan 5 peringkat
        const dIn = E.outCubic(seg(t, T.setiap - 0.4, 0.5));
        tf(dim, { o: dIn });
        const pp = spring(t - (T.setiap - 0.2), { k: 170, c: 15 });
        const pOut = E.inCubic(seg(t, T.melalui - 0.45, 0.5));
        tf(prog, { y: (1 - pp) * 60, s: lerp(0.85, 1, pp), x: -pOut * 520, ry: pOut * 25, o: Math.min(1, seg(t, T.setiap - 0.2, 0.25)) * (1 - pOut) });
        prog.parentElement.style.perspective = '1800px';
        steps.forEach((r, i) => {
          const st = T.lima - 0.5 + i * 0.32;
          const on = E.outCubic(seg(t, st, 0.3));
          const keep = i === 3 ? 1 : 0.35 + 0.65 * (1 - seg(t, st + 0.5, 0.4));
          tf(r, { o: on * keep, s: lerp(0.96, 1, on) });
        });
        const tk = spring(t - (T.setiap + 0.2), { k: 220, c: 15 });
        tf(ticket, { x: (1 - tk) * 30, o: Math.min(1, seg(t, T.setiap + 0.2, 0.2)) * (1 - pOut) });
        reveal(five1, t, T.lima - 0.3, 0.8, T.melalui - 0.2, 0.4);
        reveal(five2, t, T.lima + 0.1, 0.8, T.melalui - 0.2, 0.4);

        // Agih tugas -> agih + SLA
        const ag = spring(t - (T.melalui - 0.15), { k: 170, c: 15 });
        const morph = E.inOutCubic(seg(t, T.menetapkan - 0.2, 0.5));
        const out = E.inOutCubic(seg(t, T.notifikasi - 0.5, 0.8));
        tf(agih, { s: lerp(0.8, 1, ag), y: (1 - ag) * 50, o: Math.min(1, seg(t, T.melalui - 0.15, 0.25)) * (1 - morph) });
        tf(faiz1, { o: Math.min(1, seg(t, T.faiz - 0.15, 0.2)) });
        tf(faizGlow, { o: E.outCubic(seg(t, T.faiz - 0.6, 0.25)) * (1 - seg(t, T.faiz + 0.9, 0.4)) });
        tf(agihSla, { x: -out * 430, y: out * 40, s: lerp(1.02, 1, morph) * lerp(1, 0.66, out), o: morph });
        tiers.forEach((k) => {
          const st = T[k.tr.t] - 0.15;
          const p = spring(t - st, { k: 220, c: 15 });
          tf(k.hl, { o: E.outCubic(seg(t, st, 0.2)) * (1 - 0.65 * seg(t, st + 1.0, 0.4)) });
          tf(k.pill, { x: (1 - p) * 60, s: lerp(0.8, 1, p), o: Math.min(1, seg(t, st, 0.2)) * (1 - out) });
        });
        const AGX = 960 - (517 * AS) / 2 - 140, SLX = 960 - (533 * AS) / 2 - 140;
        const dd = { x: AGX + 440 * AS, y: 250 + 128 * AS };
        const sd = { x: SLX + 440 * AS, y: 222 + 240 * AS };
        cursorS.render(t, [
          { t: T.melalui + 0.3, x: 1150, y: 860 }, { t: T.faiz - 0.75, x: dd.x, y: dd.y }, { t: T.faiz + 1.0, x: dd.x, y: dd.y },
          { t: T.menetapkan + 0.6, x: sd.x, y: sd.y }, { t: T.keutamaan + 0.2, x: sd.x, y: sd.y },
        ], [T.faiz - 0.55, T.menetapkan + 0.75], Math.min(seg(t, T.melalui + 0.2, 0.3), 1 - seg(t, T.tinggi, 0.3)));

        // Notifikasi: titik cahaya terbang + kad
        const src = { x: 520, y: 560 };
        [[mail, T.emel - 0.35], [wa, T.wa - 0.35]].forEach(([k, st], j) => {
          const p = spring(t - st, { k: 200, c: 15 });
          tf(k.n, { x: (1 - p) * 120, s: lerp(0.85, 1, p), o: Math.min(1, seg(t, st, 0.2)) });
          const rp = seg(t, st + 0.1, 0.8);
          tf(k.ring, { s: 1 + E.outCubic(rp) * 1.8, o: rp > 0 && rp < 1 ? 1 - rp : 0 });
          for (let d = 0; d < 3; d++) {
            const dot = dots[j * 3 + d];
            const q = seg(t, st - 0.55 + d * 0.08, 0.5);
            const dst = { x: 1170, y: (j === 0 ? 300 : 490) + 75 };
            const ctl = { x: (src.x + dst.x) / 2, y: Math.min(src.y, dst.y) - 220 };
            const e = E.inOutCubic(q);
            const x = (1 - e) * (1 - e) * src.x + 2 * (1 - e) * e * ctl.x + e * e * dst.x;
            const y = (1 - e) * (1 - e) * src.y + 2 * (1 - e) * e * ctl.y + e * e * dst.y;
            tf(dot, { x: x - 7, y: y - 7, s: 1 - d * 0.2, o: q > 0 && q < 1 ? 1 : 0 });
          }
        });
      },
    };
  },
};
