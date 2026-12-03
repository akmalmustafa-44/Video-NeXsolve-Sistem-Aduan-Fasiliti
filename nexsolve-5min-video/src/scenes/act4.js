// BABAK 4 — Langkah 1: Tatacara Pengadu Hantar Aduan (24/7)
// Peta 3 langkah -> telefon (kod QR -> nexsolve.my -> loading -> borang) + pentas sorotan kanan (6 maklumat,
// taip + kursor) -> PDPA -> klik "Hantar Aduan" -> banjir cyan-emerald -> TIKET #2026-178 + notifikasi.
import { el, css, tf, seg, E, spring, lerp, maskText, reveal, ICON, Cursor, cropShot } from '../lib.js';

const SVGNS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs, parent) => {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent.appendChild(e);
  return e;
};
const typed = (txt, t, t0, t1) => {
  const n = Math.round(txt.length * Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));
  const caret = t >= t0 - 0.3 && t < t1 + 0.5 && Math.floor(t * 2.4) % 2 === 0 ? '<span style="color:#00adb5">|</span>' : '';
  return txt.slice(0, n) + caret;
};

// Kod QR ilustrasi (deterministik)
function qrSvg(parent, size) {
  const N = 25, c = size / N;
  const svg = svgEl('svg', { viewBox: `0 0 ${size} ${size}`, width: size, height: size }, parent);
  svgEl('rect', { width: size, height: size, fill: '#fff', rx: 10 }, svg);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const finder = (x, y) => (x >= 0 && x < 7 && y >= 0 && y < 7);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const inF = finder(x, y) || finder(x - (N - 7), y) || finder(x, y - (N - 7));
    if (inF) continue;
    if (rnd() > 0.52) svgEl('rect', { x: x * c, y: y * c, width: c + 0.4, height: c + 0.4, fill: '#0f172a' }, svg);
  }
  for (const [fx, fy] of [[0, 0], [N - 7, 0], [0, N - 7]]) {
    svgEl('rect', { x: fx * c + c * 0.5, y: fy * c + c * 0.5, width: c * 6, height: c * 6, fill: 'none', stroke: '#0f172a', 'stroke-width': c, rx: c }, svg);
    svgEl('rect', { x: fx * c + c * 2, y: fy * c + c * 2, width: c * 3, height: c * 3, fill: '#0f2c59', rx: c * 0.6 }, svg);
  }
  return svg;
}

export default {
  build({ root, b, img, preload }) {
    const T = {
      mari: b('Mari'), langkah: b('Langkah'), pengadu: b('pengadu'), tanpa: b('Tanpa'), mengimbas: b('mengimbas'),
      qr: b('QR'), melayari: b('melayari'), url: b('nexsolve.my'), kemudian: b('kemudian'), enam: b('enam'),
      pertama: b('Pertama', 1), agensi: b('agensi'), kedua: b('Kedua'), lokasi: b('lokasi'), tandas: b('Tandas'),
      ketiga: b('Ketiga'), paip: b('paip'), elektrik: b('elektrik'), penyaman: b('penyaman'), struktur: b('struktur'), lain: b('lain-lain'),
      keempat: b('Keempat'), tulis: b('tulis'), muat: b('muat'), telefonPintar: b('telefon'), kelima: b('Kelima'),
      masukkan: b('masukkan'), alamat: b('alamat'), kemas: b('kemas'), data: b('Data'), dilindungi: b('dilindungi'),
      pdpa: b('PDPA'), tekan: b('Tekan'), hantar: b('Hantar'), tiket: b('tiket'), dijana: b('dijana'), terus: b('terus', 1),
      end: b.dur,
    };
    const digitT = [b('dua'), b('kosong'), b('dua', 1), b('enam', 1), b('satu'), b('tujuh'), b('lapan')];
    const PHONE_IN = T.pengadu - 0.2;
    const CLICK = T.hantar + 0.25;
    const FLOOD = CLICK + 0.05;
    const STEP = [T.pertama, T.kedua, T.ketiga, T.keempat, T.kelima, T.data, T.tekan]; // sempadan langkah

    root.classList.add('bg-paper');
    el('div', 'full grid-light', root);
    const badge = el('div', 'badge light', root);
    badge.innerHTML = '<span class="num">LANGKAH 01</span><span class="txt">ADUAN DIGITAL PENGADU (24/7)</span>';

    // ---------- Pengenalan: peta 3 langkah ----------
    const intro = el('div', 'abs', root);
    css(intro, { left: 0, right: 0, top: '300px', textAlign: 'center', color: '#0f172a' });
    const iEye = el('div', 'mono', intro);
    css(iEye, { fontSize: '21px', letterSpacing: '.22em', color: '#008a91', marginBottom: '18px' });
    const iEyeIn = maskText(iEye, 'TATACARA PENGGUNAAN NEXSOLVE');
    const iT = el('div', '', intro);
    css(iT, { fontSize: '84px', fontWeight: 800, letterSpacing: '-.02em', lineHeight: 1.1 });
    const iT1 = maskText(iT, 'Dari awal hingga akhir.');
    const road = el('div', 'center', intro);
    css(road, { gap: '0px', marginTop: '64px' });
    const ROAD = [['01', 'Pengadu Hantar Aduan'], ['02', 'Admin, SLA & Agihan'], ['03', 'Closed-Loop & CSI']];
    const roadEls = ROAD.map(([n, txt], i) => {
      if (i) { const ln = el('div', '', road); css(ln, { width: '90px', height: '4px', borderRadius: '2px', background: 'linear-gradient(90deg,#00adb5,#10b981)', transformOrigin: 'left center' }); }
      const c = el('div', 'chip', road);
      css(c, { background: '#fff', border: '1px solid rgba(15,23,42,.1)', boxShadow: '0 16px 40px rgba(15,23,42,.1)', fontSize: '24px', padding: '16px 24px', color: '#0f172a' });
      c.innerHTML = `<span class="mono" style="background:#0f2c59;color:#7ff3f8;border-radius:10px;padding:4px 10px;font-size:20px">${n}</span>${txt}`;
      return c;
    });
    const roadLines = [...road.children].filter((x) => !x.classList.contains('chip'));

    // ---------- Telefon ----------
    const S = 372 / 636; // skala lajur borang dalam skrin telefon
    const FY = 92;       // permulaan kandungan borang
    const phone = el('div', 'abs', root);
    css(phone, { left: '150px', top: '150px', width: '400px', height: '800px', borderRadius: '58px', background: '#0b0f19', padding: '14px', boxShadow: '0 60px 120px rgba(15,23,42,.35), 0 0 0 2px rgba(15,23,42,.25), inset 0 0 0 2px rgba(255,255,255,.08)' });
    const scr = el('div', '', phone);
    css(scr, { position: 'relative', width: '372px', height: '772px', borderRadius: '44px', overflow: 'hidden', background: '#fff' });
    const status = el('div', 'abs mono', scr);
    css(status, { left: 0, right: 0, top: 0, height: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 30px', fontSize: '14px', fontWeight: 700, color: '#0f172a', zIndex: 5 });
    status.innerHTML = '<span>9:41</span><span>5G ▮▮▮</span>';
    const urlBar = el('div', 'abs', scr);
    css(urlBar, { left: '14px', right: '14px', top: '44px', height: '38px', borderRadius: '12px', background: '#eef2f7', display: 'flex', alignItems: 'center', gap: '8px', padding: '0 14px', fontFamily: 'JetBrains Mono', fontSize: '15px', color: '#0f172a', zIndex: 5 });
    urlBar.innerHTML = `<span style="width:15px;height:15px;color:#10b981;display:inline-flex">${ICON.lock}</span><span class="u"></span>`;
    const urlTxt = urlBar.querySelector('.u');

    // skrin QR (kamera)
    const qrScr = el('div', 'abs', scr);
    css(qrScr, { left: 0, top: 0, width: '372px', height: '772px', background: 'radial-gradient(120% 80% at 50% 40%, #1e293b, #020617)', zIndex: 4 });
    const qrBox = el('div', 'abs', qrScr);
    css(qrBox, { left: '76px', top: '220px', width: '220px', height: '220px' });
    qrSvg(qrBox, 220);
    const corners = el('div', 'abs', qrScr);
    css(corners, { left: '56px', top: '200px', width: '260px', height: '260px', border: '4px solid #00adb5', borderRadius: '26px', boxShadow: '0 0 30px rgba(0,173,181,.6)' });
    const scanLine = el('div', 'abs', qrScr);
    css(scanLine, { left: '66px', width: '240px', height: '4px', borderRadius: '2px', background: '#22d3ee', boxShadow: '0 0 18px #22d3ee' });
    const qrLbl = el('div', 'abs', qrScr);
    css(qrLbl, { left: 0, right: 0, top: '500px', textAlign: 'center', color: '#e2e8f0', fontSize: '20px', fontWeight: 700 });
    qrLbl.textContent = 'Imbas Kod QR NeXsolve';
    const qrOk = el('div', 'abs pill', qrScr);
    css(qrOk, { left: '86px', top: '550px', background: '#10b981', color: '#fff', fontSize: '17px' });
    qrOk.innerHTML = ICON.check + '<span>nexsolve.my dikesan</span>';

    // skrin loading (tangkapan sebenar) + spinner
    const loadScr = el('div', 'abs', scr);
    css(loadScr, { left: 0, top: '92px', width: '372px', height: '680px', background: '#fff', zIndex: 3 });
    const L = cropShot(loadScr, img('loading'), [1915, 995], [760, 250, 1140, 640], 0.62, preload);
    css(L.box, { left: (372 - L.w) / 2 + 'px', top: '120px', boxShadow: 'none', borderRadius: 0 });
    const spin = svgEl('svg', { viewBox: '0 0 40 40', width: 40, height: 40, style: 'position:absolute;left:166px;top:400px' }, loadScr);
    svgEl('circle', { cx: 20, cy: 20, r: 15, fill: 'none', stroke: '#dbeafe', 'stroke-width': 4 }, spin);
    const arc = svgEl('path', { d: 'M 20 5 A 15 15 0 0 1 35 20', fill: 'none', stroke: '#2563eb', 'stroke-width': 4, 'stroke-linecap': 'round' }, spin);

    // borang (tangkapan sebenar)
    const form = cropShot(scr, img('homepage'), [1895, 997], [631, 0, 1267, 997], S, preload);
    css(form.box, { left: 0, top: FY + 'px', borderRadius: 0, boxShadow: 'none' });
    const FIELDS = [[24, 254, 612, 292], [24, 340, 612, 378], [24, 426, 612, 464], [24, 512, 612, 598], [24, 646, 612, 684], [24, 732, 612, 770], [24, 905, 612, 992]];
    const FILL = ['Suruhanjaya Syarikat Malaysia (SSM)', 'Aras 9, Tandas Lelaki', 'Paip & Saliran (Bocor/Sumbat)', 'Paip Singki Tersumbat', '0123456789', 'pengadu@gmail.com'];
    const fills = FIELDS.slice(0, 6).map(([x0, y0, x1, y1], i) => {
      const f = el('div', 'abs', scr);
      css(f, { left: (x0 + 8) * S + 'px', top: FY + (y0 + 5) * S + 'px', width: (x1 - x0 - (i === 0 || i === 2 ? 56 : 16)) * S + 'px', height: Math.min(28, y1 - y0 - 10) * S + 'px', background: '#fff', fontSize: '11px', fontWeight: 600, color: '#0f172a', lineHeight: Math.min(28, y1 - y0 - 10) * S + 'px', paddingLeft: '4px', whiteSpace: 'nowrap', overflow: 'hidden' });
      return f;
    });
    const tick = el('div', 'abs', scr);
    css(tick, { left: 26 * S + 'px', top: FY + 922 * S + 'px', width: '13px', height: '13px', borderRadius: '3px', background: '#2563eb', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' });
    tick.innerHTML = `<span style="width:11px;height:11px;display:inline-flex">${ICON.check}</span>`;
    const ring = el('div', 'abs', scr);
    css(ring, { borderRadius: '8px', border: '2.5px solid #00adb5', boxShadow: '0 0 0 5px rgba(0,173,181,.18), 0 0 22px rgba(0,173,181,.45)' });
    const pBtn = el('div', 'abs center', scr);
    css(pBtn, { left: '18px', width: '336px', top: '690px', height: '58px', borderRadius: '16px', background: 'linear-gradient(90deg,#0f2c59,#00adb5)', color: '#fff', fontSize: '20px', fontWeight: 800, gap: '10px', boxShadow: '0 14px 30px rgba(0,173,181,.4)' });
    pBtn.innerHTML = `<span style="width:22px;height:22px;display:inline-flex">${ICON.check}</span>Hantar Aduan`;

    // ---------- Pentas kanan ----------
    const RX = 660, RW = 1160, RC = RX + RW / 2;
    const call = el('div', 'abs', root);
    css(call, { left: RX + 60 + 'px', top: '300px', width: '1040px', color: '#0f172a' });
    const c1 = el('div', '', call);
    css(c1, { fontSize: '72px', fontWeight: 800, letterSpacing: '-.02em', lineHeight: 1.1, display: 'flex', alignItems: 'center', gap: '26px' });
    const noDl = el('span', '', c1);
    css(noDl, { width: '96px', height: '96px', borderRadius: '26px', background: '#fee2e2', color: '#ef4444', position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none' });
    noDl.innerHTML = `<span style="width:56px;height:56px;display:inline-flex">${ICON.download}</span><span style="position:absolute;left:14px;right:14px;top:46px;height:6px;border-radius:3px;background:#ef4444;transform:rotate(-40deg)"></span>`;
    const c1t = el('span', '', c1);
    const c1In = maskText(c1t, 'Tanpa muat turun aplikasi.');
    const c2 = el('div', '', call);
    css(c2, { marginTop: '46px', display: 'flex', alignItems: 'center', gap: '24px', fontSize: '40px', fontWeight: 700, color: '#334155' });
    const c2a = el('span', 'chip', c2);
    css(c2a, { background: '#0f2c59', color: '#fff', fontSize: '30px', padding: '16px 24px' });
    c2a.innerHTML = '<span style="width:32px;height:32px;display:inline-flex;color:#7ff3f8"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM18 18h3v3h-3z"/></svg></span>Imbas Kod QR';
    const c2b = el('span', '', c2);
    c2b.textContent = 'atau';
    const c2c = el('span', 'chip mono', c2);
    css(c2c, { background: '#fff', border: '2px solid #00adb5', color: '#0f172a', fontSize: '30px', padding: '16px 24px', boxShadow: '0 14px 34px rgba(0,173,181,.22)' });
    const c3 = el('div', '', call);
    css(c3, { marginTop: '46px', fontSize: '30px', fontWeight: 600, color: '#475569', display: 'flex', alignItems: 'baseline', gap: '18px' });
    c3.innerHTML = '<span class="big mono" style="font-size:120px;font-weight:700;color:#00adb5;line-height:1">6</span><span>maklumat ringkas sahaja · <b style="color:#0f172a">24/7</b> · terus dari telefon pintar</span>';
    const big6 = c3.querySelector('.big');

    // Stepper 6 maklumat
    const stepper = el('div', 'abs', root);
    css(stepper, { left: RX + 40 + 'px', top: '150px', width: RW - 80 + 'px', height: '100px' });
    const STEPS = ['Agensi', 'Lokasi', 'Kategori', 'Ringkasan', 'Telefon', 'E-mel'];
    const sLine = el('div', 'abs', stepper);
    css(sLine, { left: '50px', right: '50px', top: '27px', height: '4px', background: 'rgba(15,23,42,.1)', borderRadius: '2px' });
    const sFill = el('div', 'abs', stepper);
    css(sFill, { left: '50px', top: '27px', height: '4px', background: 'linear-gradient(90deg,#00adb5,#10b981)', borderRadius: '2px', width: '0px' });
    const SPAN = RW - 80 - 100;
    const sDots = STEPS.map((nm, i) => {
      const d = el('div', 'abs center mono', stepper);
      css(d, { left: 50 + (SPAN * i) / 5 - 29 + 'px', top: 0, width: '58px', height: '58px', borderRadius: '50%', background: '#fff', border: '3px solid rgba(15,23,42,.15)', fontSize: '22px', fontWeight: 700, color: '#64748b' });
      d.textContent = i + 1;
      const l = el('div', 'abs', stepper);
      css(l, { left: 50 + (SPAN * i) / 5 - 80 + 'px', width: '160px', textAlign: 'center', top: '66px', fontSize: '19px', fontWeight: 700, color: '#475569' });
      l.textContent = nm;
      return { d, l };
    });

    // Kad sorotan (zum tangkapan skrin)
    const spot = el('div', 'full', root);
    css(spot, { perspective: '1800px' });
    const mkShot = (key, w, h, s) => {
      const box = el('div', 'abs shot', spot);
      css(box, { left: RC - (w * s) / 2 + 'px', top: '330px', width: w * s + 'px', height: h * s + 'px', borderRadius: '18px', boxShadow: '0 40px 90px rgba(15,23,42,.22), 0 0 0 1px rgba(15,23,42,.08)' });
      const im = el('img', '', box); im.src = img(key); preload.push(im);
      return { box, s, w, h, x: RC - (w * s) / 2, y: 330 };
    };
    const sh1 = mkShot('s1Agensi', 616, 392, 1.45);
    const sel1 = el('div', 'abs', sh1.box);
    css(sel1, { left: 0, right: 0, top: 107 * 1.45 + 'px', height: 36 * 1.45 + 'px', boxShadow: 'inset 0 0 0 3px #00adb5, 0 0 30px rgba(0,173,181,.6)' });
    const sh2 = mkShot('s2Lokasi', 623, 87, 1.45);
    const t2 = el('div', 'abs', sh2.box);
    css(t2, { left: 14 * 1.45 + 'px', top: 32 * 1.45 + 'px', width: 560 * 1.45 + 'px', height: 39 * 1.45 + 'px', background: '#fff', fontSize: '24px', color: '#0f172a', lineHeight: 39 * 1.45 + 'px', paddingLeft: '6px' });
    const loc = el('div', 'abs pill', spot);
    css(loc, { left: RC - 200 + 'px', top: '540px', background: '#0f2c59', color: '#fff', fontSize: '28px', padding: '16px 28px' });
    loc.innerHTML = '<span style="width:30px;height:30px;display:inline-flex;color:#7ff3f8"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg></span>Tandas Lelaki · Tingkat 9';
    const sh3 = mkShot('s3Kategori', 617, 306, 1.45);
    const sel3 = el('div', 'abs', sh3.box);
    css(sel3, { left: 0, right: 0, top: 144 * 1.45 + 'px', height: 36 * 1.45 + 'px', boxShadow: 'inset 0 0 0 3px #00adb5, 0 0 30px rgba(0,173,181,.6)' });
    const cats = el('div', 'abs center', spot);
    css(cats, { left: RX + 'px', width: RW + 'px', top: '820px', gap: '14px' });
    const CATS = [[T.paip, 'Paip', '#2563eb'], [T.elektrik, 'Elektrik', '#f59e0b'], [T.penyaman, 'Penyaman Udara (HVAC)', '#00adb5'], [T.struktur, 'Struktur', '#64748b'], [T.lain, 'Lain-lain', '#10b981']];
    const catEls = CATS.map(([at, nm, col]) => {
      const c = el('div', 'chip', cats);
      css(c, { background: '#fff', border: `2px solid ${col}`, color: '#0f172a', boxShadow: `0 10px 26px ${col}33`, fontSize: '22px' });
      c.innerHTML = `<span style="width:12px;height:12px;border-radius:50%;background:${col}"></span>${nm}`;
      return { at, c };
    });
    const sh4 = mkShot('s4Ringkasan', 616, 143, 1.45);
    const t4 = el('div', 'abs', sh4.box);
    css(t4, { left: 14 * 1.45 + 'px', top: 36 * 1.45 + 'px', width: 520 * 1.45 + 'px', height: 30 * 1.45 + 'px', background: '#fff', fontSize: '24px', color: '#0f172a', lineHeight: 30 * 1.45 + 'px', paddingLeft: '6px' });
    const up = el('div', 'abs glass-light', spot);
    css(up, { left: RC - 330 + 'px', top: '600px', width: '660px', height: '120px', display: 'flex', alignItems: 'center', gap: '20px', padding: '0 26px' });
    up.innerHTML = `<div style="width:72px;height:72px;border-radius:16px;flex:none;background:linear-gradient(135deg,#0ea5e9,#2563eb);color:#fff;display:flex;align-items:center;justify-content:center"><span style="width:38px;height:38px;display:inline-flex">${ICON.file}</span></div>
      <div style="flex:1;color:#0f172a"><div style="display:flex;justify-content:space-between"><span class="mono" style="font-size:20px;font-weight:700">gambar_bukti_paip.jpg</span><span class="mono pc" style="font-size:20px;color:#008a91;font-weight:700"></span></div>
      <div style="height:10px;border-radius:5px;background:#e2e8f0;margin-top:12px;overflow:hidden"><div class="br" style="height:100%;width:100%;background:linear-gradient(90deg,#00adb5,#10b981);transform-origin:left center"></div></div>
      <div style="margin-top:9px;font-size:17px;font-weight:600;color:#64748b;display:flex;align-items:center;gap:6px"><span style="width:18px;height:18px;display:inline-flex">${ICON.phone}</span>Terus dari telefon pintar</div></div>`;
    const upPc = up.querySelector('.pc'), upBr = up.querySelector('.br');
    const sh5 = mkShot('s5Telefon', 616, 96, 1.45);
    const sh6 = mkShot('s6Emel', 618, 99, 1.45);
    css(sh5.box, { top: '330px' }); css(sh6.box, { top: '490px' });
    const t5 = el('div', 'abs', sh5.box);
    css(t5, { left: 14 * 1.45 + 'px', top: 35 * 1.45 + 'px', width: 580 * 1.45 + 'px', height: 38 * 1.45 + 'px', background: '#fff', fontSize: '24px', color: '#0f172a', lineHeight: 38 * 1.45 + 'px', paddingLeft: '6px' });
    const t6 = el('div', 'abs', sh6.box);
    css(t6, { left: 14 * 1.45 + 'px', top: 32 * 1.45 + 'px', width: 580 * 1.45 + 'px', height: 38 * 1.45 + 'px', background: '#fff', fontSize: '24px', color: '#0f172a', lineHeight: 38 * 1.45 + 'px', paddingLeft: '6px' });
    const rt = el('div', 'abs pill', spot);
    css(rt, { left: RC - 260 + 'px', top: '700px', background: '#ecfdf5', border: '2px solid #10b981', color: '#065f46', fontSize: '24px', padding: '14px 26px' });
    rt.innerHTML = `<span style="width:26px;height:26px;display:inline-flex;color:#10b981">${ICON.chat}</span><span style="width:26px;height:26px;display:inline-flex;color:#2563eb">${ICON.mail}</span>Kemas kini status masa nyata`;
    const sh7 = mkShot('pdpa', 613, 131, 1.45);
    css(sh7.box, { top: '380px' });
    const tick7 = el('div', 'abs', sh7.box);
    css(tick7, { left: 22 * 1.45 + 'px', top: 30 * 1.45 + 'px', width: 21 * 1.45 + 'px', height: 21 * 1.45 + 'px', borderRadius: '6px', background: '#2563eb', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' });
    tick7.innerHTML = `<span style="width:24px;height:24px;display:inline-flex">${ICON.check}</span>`;
    const shield = el('div', 'abs', spot);
    css(shield, { left: RC - 250 + 'px', top: '640px', width: '500px', height: '150px', display: 'flex', alignItems: 'center', gap: '24px', padding: '0 30px', borderRadius: '28px', background: 'linear-gradient(135deg,#0f2c59,#134e4a)', color: '#fff', boxShadow: '0 30px 70px rgba(15,44,89,.4)' });
    shield.innerHTML = `<div class="sg" style="width:96px;height:96px;flex:none;color:#34d399;filter:drop-shadow(0 0 16px #10b981)">${ICON.shield}</div>
      <div><div class="mono" style="font-size:18px;letter-spacing:.16em;color:#7ff3f8">PDPA 2010</div><div style="font-size:30px;font-weight:800;margin-top:4px">Pematuhan PDPA</div><div style="font-size:17px;color:rgba(255,255,255,.7);margin-top:2px">Data peribadi dilindungi sepenuhnya</div></div>`;
    const sg = shield.querySelector('.sg');
    const bigBtn = el('div', 'abs center', spot);
    css(bigBtn, { left: RC - 260 + 'px', top: '470px', width: '520px', height: '120px', borderRadius: '30px', background: 'linear-gradient(90deg,#0f2c59,#00adb5)', color: '#fff', fontSize: '42px', fontWeight: 800, gap: '18px', boxShadow: '0 30px 70px rgba(0,173,181,.45)' });
    bigBtn.innerHTML = `<span style="width:44px;height:44px;display:inline-flex">${ICON.check}</span>Hantar Aduan`;
    const shots = [sh1, sh2, sh3, sh4, [sh5, sh6], sh7, bigBtn];
    const cursor = new Cursor(root, '#00adb5');

    // ---------- Banjir + tiket ----------
    const flood = el('div', 'full', root);
    css(flood, { background: 'radial-gradient(1400px 900px at 30% 20%, #00adb5 0%, #0e7c86 35%, #0b4f5c 60%, #07303d 100%)' });
    const fl2 = el('div', 'full', flood);
    css(fl2, { background: 'linear-gradient(135deg, rgba(16,185,129,.55), rgba(0,0,0,0) 60%)' });
    el('div', 'full grid-dark', flood);
    const tk = el('div', 'abs', flood);
    css(tk, { left: '260px', top: '300px', width: '1400px', textAlign: 'center' });
    const tkEye = el('div', 'mono', tk);
    css(tkEye, { fontSize: '26px', letterSpacing: '.3em', color: '#ccfbf1' });
    tkEye.textContent = 'TIKET DIGITAL UNIK';
    const tkNum = el('div', 'mono center', tk);
    css(tkNum, { marginTop: '20px', fontSize: '150px', fontWeight: 700, color: '#fff', gap: '6px', textShadow: '0 10px 40px rgba(0,0,0,.35)' });
    const hash = el('span', '', tkNum); hash.textContent = '#';
    const DIG = ['2', '0', '2', '6', '-', '1', '7', '8'];
    let di = 0;
    const slots = DIG.map((ch) => {
      const sp = el('span', '', tkNum);
      css(sp, { display: 'inline-block', height: '1.15em', overflow: 'hidden', lineHeight: '1.15em', verticalAlign: 'top' });
      if (ch === '-') { sp.textContent = '-'; return { sp, dash: true }; }
      const strip = el('span', '', sp);
      css(strip, { display: 'block' });
      const target = +ch;
      strip.innerHTML = Array.from({ length: 10 }, (_, k) => `<div>${(target + 6 + k) % 10}</div>`).join('');
      return { sp, strip, at: digitT[di++] };
    });
    const ok = el('div', 'pill', tk);
    css(ok, { marginTop: '26px', background: '#fff', color: '#065f46', fontSize: '30px', padding: '16px 32px', boxShadow: '0 20px 50px rgba(0,0,0,.25)' });
    ok.innerHTML = `<span style="width:32px;height:32px;display:inline-flex;color:#10b981">${ICON.check}</span>BERJAYA DIJANA`;
    const notes = [['E-mel Pengesahan', 'Aduan #2026-178 diterima · Tandas Lelaki Tingkat 9', 'mail', '#2563eb', 1290, 690], ['WhatsApp Alert', 'Tiket #2026-178 dijana · pantau status masa nyata', 'chat', '#10b981', 120, 690]];
    const nEls = notes.map(([tt, sub, ic, col, x, y]) => {
      const n = el('div', 'abs glass', flood);
      css(n, { left: x + 'px', top: y + 'px', width: '520px', height: '110px', display: 'flex', alignItems: 'center', gap: '18px', padding: '0 22px', borderRadius: '24px' });
      n.innerHTML = `<div style="width:62px;height:62px;flex:none;border-radius:16px;background:${col};color:#fff;display:flex;align-items:center;justify-content:center"><span style="width:34px;height:34px;display:inline-flex">${ICON[ic]}</span></div>
        <div><div style="font-size:23px;font-weight:800">${tt}</div><div style="font-size:16px;font-weight:600;color:rgba(255,255,255,.8);margin-top:4px">${sub}</div></div>`;
      return n;
    });

    const curPhase = (t) => { let k = -1; STEP.forEach((s, i) => { if (t >= s - 0.3) k = i; }); return k; };

    return {
      theme: (lt) => (lt < FLOOD + 0.35 ? 'light' : 'dark'),
      render(t) {
        tf(badge, { o: E.outCubic(seg(t, PHONE_IN, 0.5)), x: (1 - E.outCubic(seg(t, PHONE_IN, 0.6))) * -30 });

        // Pengenalan
        const iOut = E.inCubic(seg(t, PHONE_IN - 0.3, 0.5));
        reveal(iEyeIn, t, 0.1, 0.6);
        reveal(iT1, t, 0.3, 0.8);
        roadEls.forEach((c, i) => {
          const sp = spring(t - (0.9 + i * 0.35), { k: 220, c: 15 });
          const hi = i === 0 ? E.outCubic(seg(t, T.langkah, 0.4)) : 0;
          const dim = i > 0 ? E.outCubic(seg(t, T.langkah, 0.4)) : 0;
          tf(c, { y: (1 - sp) * 30, s: lerp(0.7, 1, sp) * (1 + hi * 0.08), o: Math.min(1, seg(t, 0.9 + i * 0.35, 0.2)) * (1 - dim * 0.6) });
          c.style.boxShadow = hi ? `0 16px 40px rgba(15,23,42,.1), 0 0 0 ${(3 * hi).toFixed(1)}px #00adb5, 0 0 ${(40 * hi).toFixed(0)}px rgba(0,173,181,.5)` : '0 16px 40px rgba(15,23,42,.1)';
        });
        roadLines.forEach((ln, i) => { ln.style.transform = `scaleX(${E.inOutCubic(seg(t, 1.1 + i * 0.35, 0.4)).toFixed(3)})`; });
        tf(intro, { y: -iOut * 120, o: 1 - iOut });
        intro.style.display = iOut >= 1 ? 'none' : 'block';

        // Telefon masuk
        const pIn = spring(t - PHONE_IN, { k: 130, c: 15 });
        const pOut = E.inCubic(seg(t, T.tekan + 0.4, 0.6));
        tf(phone, { x: (1 - pIn) * -620 - pOut * 0, ry: (1 - pIn) * 30, o: Math.min(1, seg(t, PHONE_IN, 0.2)) });
        // skrin QR
        const qrOut = seg(t, T.url - 0.2, 0.3);
        tf(qrScr, { o: 1 - qrOut });
        scanLine.style.top = 210 + ((Math.sin((t - T.mengimbas) * 3) + 1) / 2) * 236 + 'px';
        tf(scanLine, { o: E.outCubic(seg(t, T.mengimbas - 0.2, 0.3)) });
        tf(qrOk, { o: E.outCubic(seg(t, T.qr + 0.3, 0.3)), y: (1 - E.outBack(seg(t, T.qr + 0.3, 0.5))) * 20 });
        urlTxt.innerHTML = typed('nexsolve.my', t, T.url - 0.1, T.url + 0.9);
        // loading -> borang
        const lOut = E.inOutCubic(seg(t, T.kemudian - 0.2, 0.6));
        tf(loadScr, { o: (1 - lOut) * Math.min(1, seg(t, T.url - 0.2, 0.2)), s: lerp(1, 1.1, lOut) });
        arc.setAttribute('transform', `rotate(${(t * 420) % 360} 20 20)`);
        tf(form.box, { s: lerp(0.9, 1, lOut), o: lOut });
        css(form.box, { transformOrigin: '50% 20%' });
        const ph = curPhase(t);
        const fIdx = ph >= 0 ? Math.min(ph, 6) : -1;
        if (fIdx >= 0 && fIdx <= 6 && t < T.tekan - 0.3) {
          const [x0, y0, x1, y1] = fIdx === 4 ? [24, 646, 612, 770] : FIELDS[fIdx === 5 ? 6 : fIdx];
          css(ring, { left: x0 * S - 4 + 'px', top: FY + y0 * S - 4 + 'px', width: (x1 - x0) * S + 8 + 'px', height: (y1 - y0) * S + 8 + 'px' });
          tf(ring, { o: E.outCubic(seg(t, STEP[ph] - 0.3, 0.3)) });
        } else tf(ring, { o: 0 });
        const FT = [[T.agensi + 0.2, T.agensi + 0.2], [T.lokasi, T.lokasi + 1.6], [T.paip, T.paip], [T.tulis, T.tulis + 0.9], [T.masukkan, T.masukkan + 0.9], [T.alamat, T.alamat + 0.9]];
        fills.forEach((f, i) => {
          const [a, z] = FT[i];
          const n = z > a ? Math.round(FILL[i].length * Math.min(1, Math.max(0, (t - a) / (z - a)))) : FILL[i].length;
          f.textContent = FILL[i].slice(0, n);
          f.style.opacity = t >= a ? 1 : 0;
        });
        tf(tick, { s: spring(t - T.dilindungi, { k: 300, c: 14 }), o: t >= T.dilindungi ? 1 : 0 });
        const pb = Math.max(0, 1 - Math.abs(t - CLICK) / 0.25);
        tf(pBtn, { s: 1 - pb * 0.06, o: lOut });
        pBtn.style.boxShadow = `0 14px 30px rgba(0,173,181,.4), 0 0 ${(60 * pb).toFixed(0)}px rgba(16,185,129,${pb.toFixed(2)})`;

        // Seruan kanan (sebelum langkah borang)
        const cOut = E.inCubic(seg(t, T.pertama - 0.6, 0.45));
        tf(call, { o: 1 - cOut, x: -cOut * 80 });
        call.style.display = t < T.tanpa - 0.4 || cOut >= 1 ? 'none' : 'block';
        tf(noDl, { s: spring(t - (T.tanpa - 0.1), { k: 240, c: 14 }), o: Math.min(1, seg(t, T.tanpa - 0.1, 0.15)) });
        reveal(c1In, t, T.tanpa, 0.7);
        const q1 = spring(t - (T.mengimbas - 0.1), { k: 220, c: 15 });
        tf(c2a, { y: (1 - q1) * 30, o: Math.min(1, seg(t, T.mengimbas - 0.1, 0.2)) });
        tf(c2b, { o: E.outCubic(seg(t, T.melayari - 0.4, 0.3)) });
        const q3 = spring(t - (T.melayari - 0.1), { k: 220, c: 15 });
        tf(c2c, { y: (1 - q3) * 30, o: Math.min(1, seg(t, T.melayari - 0.1, 0.2)) });
        c2c.innerHTML = typed('nexsolve.my', t, T.url - 0.1, T.url + 0.9) || '&nbsp;';
        const s6 = spring(t - (T.enam - 0.15), { k: 200, c: 12 });
        tf(c3, { o: Math.min(1, seg(t, T.enam - 0.2, 0.2)), y: (1 - s6) * 30 });
        tf(big6, { s: lerp(0.4, 1, s6) });

        // Stepper
        const stIn = spring(t - (T.enam - 0.2), { k: 180, c: 16 });
        const stOut = E.inCubic(seg(t, T.tekan - 0.2, 0.4));
        tf(stepper, { y: (1 - stIn) * -40, o: Math.min(1, seg(t, T.enam - 0.2, 0.3)) * (1 - stOut) });
        const sIdx = ph < 0 ? -1 : ph <= 3 ? ph : ph === 4 ? (t < T.alamat - 0.3 ? 4 : 5) : 6;
        const sStart = [STEP[0], STEP[1], STEP[2], STEP[3], STEP[4], T.alamat, STEP[5]].map((x) => x - 0.3);
        sDots.forEach(({ d, l }, i) => {
          const act = i === sIdx, done = i < sIdx;
          d.style.background = act ? '#00adb5' : done ? '#10b981' : '#fff';
          d.style.borderColor = act ? '#00adb5' : done ? '#10b981' : 'rgba(15,23,42,.15)';
          d.style.color = act || done ? '#fff' : '#64748b';
          d.style.boxShadow = act ? '0 0 0 8px rgba(0,173,181,.18), 0 10px 26px rgba(0,173,181,.45)' : 'none';
          d.innerHTML = done ? `<span style="width:28px;height:28px;display:inline-flex">${ICON.check}</span>` : String(i + 1);
          l.style.color = act ? '#008a91' : '#475569';
          const pop = spring(t - (sStart[i] ?? 0), { k: 300, c: 14 });
          tf(d, { s: act ? lerp(1, 1.12, pop) : 1 });
        });
        const prog = sIdx < 0 ? 0 : lerp(Math.max(0, sIdx - 1) / 5, Math.min(sIdx, 5) / 5, E.inOutCubic(seg(t, sStart[sIdx], 0.6)));
        sFill.style.width = (SPAN * prog).toFixed(1) + 'px';

        // Sorotan: tukar kad ikut langkah (sebat ke kiri / masuk dari kanan, 2.5D)
        shots.forEach((sh, i) => {
          const list = Array.isArray(sh) ? sh : [sh];
          const a = STEP[i] - 0.3, z = i < 6 ? STEP[i + 1] - 0.3 : FLOOD + 0.9;
          const pin = spring(t - a, { k: 170, c: 17 });
          const pout = E.inCubic(seg(t, z - 0.35, 0.35));
          list.forEach((s, j) => {
            const e = s.box || s;
            const vis = t >= a && t < z;
            e.style.display = vis ? 'block' : 'none';
            if (!vis) return;
            tf(e, { x: (1 - pin) * 420 - pout * 520, ry: (1 - pin) * -24 + pout * 18, s: lerp(0.9, 1, pin), y: j * (1 - pin) * 40, o: Math.min(1, seg(t, a, 0.2)) * (1 - pout) });
          });
        });
        // langkah 1: kursor pilih SSM
        tf(sel1, { o: E.outCubic(seg(t, T.agensi, 0.25)) * (0.7 + 0.3 * Math.sin(t * 6)) });
        // langkah 2: taip lokasi + pin
        t2.innerHTML = typed('Aras 9, Tandas Lelaki', t, T.lokasi, T.lokasi + 1.6);
        const lp = spring(t - (T.tandas - 0.1), { k: 230, c: 14 });
        tf(loc, { y: (1 - lp) * 40, s: lerp(0.6, 1, lp), o: Math.min(1, seg(t, T.tandas - 0.1, 0.2)) * (t < STEP[2] - 0.5 ? 1 : 1 - seg(t, STEP[2] - 0.5, 0.3)) });
        loc.style.display = t > T.lokasi && t < STEP[2] ? 'flex' : 'none';
        // langkah 3: kategori
        tf(sel3, { o: E.outCubic(seg(t, T.paip - 0.1, 0.25)) });
        cats.style.display = t > STEP[2] - 0.3 && t < STEP[3] ? 'flex' : 'none';
        catEls.forEach(({ at, c }) => {
          const sp = spring(t - (at - 0.1), { k: 260, c: 14 });
          tf(c, { y: (1 - sp) * 30, s: lerp(0.5, 1, sp), o: Math.min(1, seg(t, at - 0.1, 0.15)) * (1 - seg(t, STEP[3] - 0.6, 0.3)) });
        });
        // langkah 4: taip ringkasan + muat naik gambar
        t4.innerHTML = typed('Paip Singki Tersumbat', t, T.tulis, T.tulis + 0.9);
        up.style.display = t > STEP[3] && t < STEP[4] ? 'flex' : 'none';
        const upP = spring(t - (T.muat - 0.2), { k: 200, c: 16 });
        tf(up, { y: (1 - upP) * 50, o: Math.min(1, seg(t, T.muat - 0.2, 0.2)) * (1 - seg(t, STEP[4] - 0.6, 0.3)) });
        const pr = E.inOutCubic(seg(t, T.muat, 1.8));
        upBr.style.transform = `scaleX(${pr.toFixed(4)})`;
        upPc.textContent = Math.round(pr * 100) + '%';
        // langkah 5-6: telefon + e-mel
        t5.innerHTML = typed('0123456789', t, T.masukkan, T.masukkan + 0.9);
        t6.innerHTML = typed('pengadu@gmail.com', t, T.alamat, T.alamat + 0.9);
        rt.style.display = t > STEP[4] && t < STEP[5] ? 'flex' : 'none';
        const rp = spring(t - (T.kemas - 0.2), { k: 220, c: 15 });
        tf(rt, { y: (1 - rp) * 40, o: Math.min(1, seg(t, T.kemas - 0.2, 0.2)) * (1 - seg(t, STEP[5] - 0.6, 0.3)) });
        // PDPA
        tf(tick7, { s: spring(t - T.dilindungi, { k: 300, c: 14 }), o: t >= T.dilindungi ? 1 : 0 });
        shield.style.display = t > STEP[5] && t < STEP[6] ? 'flex' : 'none';
        const shp = spring(t - (T.pdpa - 0.4), { k: 220, c: 13 });
        tf(shield, { y: (1 - shp) * 50, s: lerp(0.7, 1, shp), o: Math.min(1, seg(t, T.pdpa - 0.4, 0.2)) * (1 - seg(t, STEP[6] - 0.6, 0.3)) });
        sg.style.filter = `drop-shadow(0 0 ${(10 + 10 * Math.sin(t * 5)).toFixed(1)}px #10b981)`;

        // Kursor: SSM -> butang Hantar
        const bx = RC + 40, by = 530;
        cursor.render(t, [
          { t: T.pertama, x: RC + 300, y: 900 }, { t: T.agensi - 0.05, x: sh1.x + 330, y: sh1.y + 125 * 1.45 }, { t: T.agensi + 1.2, x: sh1.x + 330, y: sh1.y + 125 * 1.45 },
          { t: T.tekan - 0.2, x: RC + 300, y: 860 }, { t: CLICK - 0.1, x: bx, y: by }, { t: CLICK + 1, x: bx, y: by },
        ], [T.agensi, CLICK], Math.min(1, seg(t, T.pertama, 0.3)) * (t < T.kedua - 0.5 || t > T.tekan - 0.3 ? 1 : 0) * (1 - seg(t, FLOOD + 0.3, 0.2)));
        const bp = Math.max(0, 1 - Math.abs(t - CLICK) / 0.2);
        bigBtn.style.boxShadow = `0 30px 70px rgba(0,173,181,.45), 0 0 0 ${(10 * bp).toFixed(1)}px rgba(16,185,129,.35)`;
        if (t >= STEP[6] - 0.3 && t < FLOOD) bigBtn.style.transform += ` scale(${(1 - bp * 0.05).toFixed(3)})`;

        // Banjir dari titik klik
        const fl = E.inOutCubic(seg(t, FLOOD, 0.75));
        flood.style.display = fl > 0 ? 'block' : 'none';
        flood.style.clipPath = `circle(${(fl * 2300).toFixed(1)}px at ${bx}px ${by}px)`;
        if (fl > 0) {
          const tkIn = spring(t - (FLOOD + 0.45), { k: 160, c: 15 });
          tf(tkEye, { o: Math.min(1, seg(t, FLOOD + 0.45, 0.3)) });
          tf(tkNum, { s: lerp(0.85, 1, tkIn), o: Math.min(1, seg(t, FLOOD + 0.4, 0.3)) });
          tf(hash, { o: 1 });
          slots.forEach((sl) => {
            if (sl.dash) { tf(sl.sp, { o: Math.min(1, seg(t, digitT[3] + 0.2, 0.2)) }); return; }
            const r = spring(t - (sl.at - 0.15), { k: 200, c: 17 });
            sl.strip.style.transform = `translateY(${(-(1 - r) * 6 * 1.15 - 4 * 1.15).toFixed(3)}em)`;
            tf(sl.sp, { o: Math.min(1, seg(t, sl.at - 0.25, 0.15)) });
          });
          tf(tk, { o: 1 - E.inCubic(seg(t, T.end - 0.45, 0.4)) });
          const okp = spring(t - (T.dijana - 0.1), { k: 240, c: 13 });
          tf(ok, { s: lerp(0.5, 1, okp), o: Math.min(1, seg(t, T.dijana - 0.1, 0.15)) });
          nEls.forEach((n, i) => {
            const st = T.terus + 0.1 + i * 0.35;
            const p = spring(t - st, { k: 170, c: 14 });
            tf(n, { y: (1 - p) * 120 + Math.sin(t * 1.6 + i) * 6, x: (i ? -1 : 1) * (1 - p) * 120, o: Math.min(1, seg(t, st, 0.2)) * (1 - E.inCubic(seg(t, T.end - 0.45, 0.4))) });
          });
        }
      },
    };
  },
};
