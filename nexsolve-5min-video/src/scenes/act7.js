// BABAK 7 — Tadbir Urus: Cetak PDF Automatik & Eksport Excel 1-Klik
// Tajuk soalan -> dosier PDF #2026-001 menggelongsor turun (sorotan BIL & blok tandatangan) ->
// klik "Eksport Excel" -> kipas 2 tab -> Tab 1 (224 kes, 221 selesai, bar kategori) -> Tab 2 imbasan jejak audit.
import { el, css, tf, seg, E, spring, lerp, maskText, reveal, ICON, Cursor, piiBlur } from '../lib.js';

export default {
  theme: 'dark',
  build({ root, b, img, preload }) {
    const T = {
      bagaimana: b('Bagaimana'), pelaporan: b('pelaporan'), nx: b('NeXsolve'), borang: b('borang'), siasatan: b('siasatan'), pdf: b('PDF'),
      automatik: b('automatik'), semakan: b('semakan'), ttd: b('tandatangan'), dengan: b('Dengan', 1), klik: b('klik'),
      dieksport: b('dieksport'), excel: b('Excel'), paparan: b('paparan'), tab1: b('Tab'), bulanan: b('bulanan'),
      kategori: b('kategori'), dua2: b('dua', 1), kes: b('kes'), direkodkan: b('direkodkan'), tab2: b('Tab', 1),
      rekod: b('rekod'), jejak: b('jejak'), seratus: b('seratus'), telus: b('telus'), end: b.dur,
    };
    const PDF = T.nx - 0.3, XL = T.dengan - 0.3, TAB1 = T.tab1 - 0.3, TAB2 = T.tab2 - 0.3;

    root.classList.add('bg-navy');
    el('div', 'full grid-dark', root);
    const badge = el('div', 'badge', root);
    badge.innerHTML = '<span class="num">TADBIR URUS</span><span class="txt">CETAK PDF &amp; EKSPORT EXCEL 1-KLIK</span>';

    // ---------- Tajuk soalan ----------
    const q = el('div', 'abs', root);
    css(q, { left: 0, right: 0, top: '380px', textAlign: 'center' });
    const qe = el('div', 'mono', q);
    css(qe, { fontSize: '22px', letterSpacing: '.24em', color: '#7ff3f8', marginBottom: '20px' });
    const qeIn = maskText(qe, 'TADBIR URUS PENTADBIRAN');
    const qt = el('div', '', q);
    css(qt, { fontSize: '100px', fontWeight: 800, letterSpacing: '-.02em' });
    const qt1 = maskText(qt, 'Audit & ');
    const qt2 = maskText(qt, 'Pelaporan?');
    css(qt2, { color: '#7ff3f8' });

    // ---------- Dosier PDF ----------
    const CS = 0.84;
    const wrapP = el('div', 'full', root);
    css(wrapP, { perspective: '2200px' });
    const dos = el('div', 'abs shot', wrapP);
    css(dos, { left: '250px', top: '138px', width: 653 * CS + 'px', height: 988 * CS + 'px', transformOrigin: '50% 0%' });
    const dImg = el('img', '', dos); dImg.src = img('cetak'); preload.push(dImg);
    piiBlur(dos, [[182, 196, 318, 216], [182, 223, 318, 243], [70, 860, 222, 878]], 653, 988);
    const hl = (x0, y0, x1, y1, col) => {
      const h = el('div', 'abs', dos);
      css(h, { left: x0 * CS + 'px', top: y0 * CS + 'px', width: (x1 - x0) * CS + 'px', height: (y1 - y0) * CS + 'px', borderRadius: '6px', border: `3px solid ${col}`, boxShadow: `0 0 24px ${col}` });
      return h;
    };
    const hBil = hl(494, 129, 578, 150, '#00adb5');
    const hSig = [[62, 850, 227, 896], [237, 850, 402, 896], [412, 850, 578, 896]].map((r) => hl(...r, '#f59e0b'));
    const pdfR = el('div', 'abs', root);
    css(pdfR, { left: '960px', top: '230px', width: '820px' });
    const pTag = el('div', 'pill mono', pdfR);
    css(pTag, { background: '#ef4444', color: '#fff', fontSize: '22px', padding: '10px 20px' });
    pTag.innerHTML = `<span style="width:24px;height:24px;display:inline-flex">${ICON.file}</span>PDF · BIL #2026-001`;
    const pT = el('div', '', pdfR);
    css(pT, { fontSize: '66px', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-.015em', marginTop: '26px' });
    const pT1 = maskText(pT, 'Borang PDF');
    el('br', '', pT);
    const pT2 = maskText(pT, 'dijana automatik.');
    css(pT2, { color: '#7ff3f8' });
    const LIST = [[T.borang, 'Borang aduan rasmi bernombor siri', 'file'], [T.siasatan, 'Laporan siasatan & pembaikan FM', 'wrench'], [T.semakan, 'Sedia untuk semakan fizikal', 'eye'], [T.ttd, 'Blok tandatangan 3 pihak', 'check']];
    const items = LIST.map(([at, txt, ic]) => {
      const r = el('div', '', pdfR);
      css(r, { display: 'flex', alignItems: 'center', gap: '18px', marginTop: '22px', fontSize: '27px', fontWeight: 700, color: 'rgba(255,255,255,.9)' });
      r.innerHTML = `<span style="width:52px;height:52px;flex:none;border-radius:14px;background:rgba(0,173,181,.16);color:#7ff3f8;display:inline-flex;align-items:center;justify-content:center"><span style="width:28px;height:28px;display:inline-flex">${ICON[ic]}</span></span>${txt}`;
      return { at, r };
    });
    const sigLbl = el('div', 'abs', root);
    css(sigLbl, { left: '960px', top: '820px', display: 'flex', gap: '12px' });
    ['Tandatangan Pengadu', 'Juruteknik Pengesah', 'Executive Fasiliti'].forEach((s) => {
      const c = el('div', 'chip', sigLbl);
      css(c, { background: 'rgba(245,158,11,.14)', border: '1px solid #f59e0b', color: '#fde68a', fontSize: '19px', padding: '10px 16px' });
      c.textContent = s;
    });

    // ---------- Eksport Excel 1-klik ----------
    const xbtn = el('div', 'abs center', root);
    css(xbtn, { left: '1060px', top: '430px', width: '560px', height: '124px', borderRadius: '30px', background: 'linear-gradient(135deg,#107c41,#21a366)', color: '#fff', fontSize: '40px', fontWeight: 800, gap: '18px', boxShadow: '0 30px 70px rgba(16,124,65,.5)' });
    xbtn.innerHTML = `<span style="width:46px;height:46px;display:inline-flex">${ICON.sheet}</span>Eksport Excel (1-Klik)`;
    const xfile = el('div', 'abs pill mono', root);
    css(xfile, { left: '1130px', top: '590px', background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.2)', fontSize: '22px' });
    xfile.innerHTML = `<span style="width:24px;height:24px;display:inline-flex;color:#4ade80">${ICON.sheet}</span>NeXsolve_Rekod_Aduan.xlsx · 2 Tab`;
    const cursor = new Cursor(root, '#21a366');
    const fan = el('div', 'full', root);
    css(fan, { perspective: '2000px' });
    const mkTab = (key, w, h, label) => {
      const c = el('div', 'abs', fan);
      css(c, { left: 960 - 360 + 'px', top: '300px', width: '720px', transformOrigin: '50% 100%' });
      const s = el('div', 'shot', c);
      css(s, { width: '720px', height: (720 * h) / w + 'px' });
      const im = el('img', '', s); im.src = img(key); preload.push(im);
      const l = el('div', 'pill', c);
      css(l, { marginTop: '16px', background: '#107c41', color: '#fff', fontSize: '22px' });
      l.innerHTML = `<span style="width:22px;height:22px;display:inline-flex">${ICON.sheet}</span>${label}`;
      return c;
    };
    const fanA = mkTab('excel1', 912, 668, 'Tab 1 · Dashboard Analisis');
    const fanB = mkTab('excel2', 1916, 771, 'Tab 2 · Rekod Penuh');
    if (fanB.firstChild) piiBlur(fanB.firstChild, [[1100, 82, 1482, 771]], 1916, 771);

    // ---------- Tab 1 ----------
    const t1 = el('div', 'abs shot', root);
    css(t1, { left: '100px', top: '170px', width: '912px', height: '668px' });
    const t1Img = el('img', '', t1); t1Img.src = img('excel1'); preload.push(t1Img);
    const kpi = (top, col, label) => {
      const c = el('div', 'abs glass-dark', root);
      css(c, { left: '1080px', top: top + 'px', width: '740px', height: '120px', display: 'flex', alignItems: 'center', gap: '24px', padding: '0 30px' });
      c.innerHTML = `<div class="n mono" style="font-size:64px;font-weight:700;color:${col};min-width:170px"></div><div style="font-size:28px;font-weight:800">${label}</div>`;
      return { c, n: c.querySelector('.n') };
    };
    const k1 = kpi(170, '#7ff3f8', 'Kes Direkodkan');
    const k2 = kpi(306, '#34d399', 'Kes Selesai');
    const cat = el('div', 'abs glass-dark', root);
    css(cat, { left: '1080px', top: '442px', width: '740px', height: '396px', padding: '26px 30px' });
    cat.innerHTML = '<div style="font-size:24px;font-weight:800;margin-bottom:10px">Kategori Kerosakan</div>';
    const CATS = [['Lain-lain', 66, '#10b981'], ['Paip', 61, '#2563eb'], ['Struktur', 51, '#94a3b8'], ['Elektrik', 36, '#f59e0b'], ['Penyaman Udara', 10, '#00adb5']];
    const cRows = CATS.map(([nm, v, col]) => {
      const r = el('div', '', cat);
      css(r, { display: 'flex', alignItems: 'center', gap: '16px', marginTop: '18px' });
      r.innerHTML = `<div style="width:190px;font-size:21px;font-weight:700">${nm}</div><div style="flex:1;height:22px;border-radius:11px;background:rgba(255,255,255,.08);overflow:hidden"><div class="f" style="height:100%;width:${(v / 66) * 100}%;border-radius:11px;background:${col};transform-origin:left center;box-shadow:0 0 16px ${col}88"></div></div><div class="v mono" style="width:60px;text-align:right;font-size:21px;font-weight:700"></div>`;
      return { f: r.querySelector('.f'), v: r.querySelector('.v'), n: v };
    });

    // ---------- Tab 2 ----------
    const X2 = 0.92;
    const t2 = el('div', 'abs shot', root);
    css(t2, { left: (1920 - 1916 * X2) / 2 + 'px', top: '150px', width: 1916 * X2 + 'px', height: 771 * X2 + 'px' });
    const t2Img = el('img', '', t2); t2Img.src = img('excel2'); preload.push(t2Img);
    piiBlur(t2, [[1100, 82, 1482, 771]], 1916, 771);
    const scan = el('div', 'abs', t2);
    css(scan, { left: 0, right: 0, height: 21 * X2 + 'px', background: 'rgba(0,173,181,.22)', boxShadow: '0 0 0 2px #00adb5, 0 0 30px rgba(0,173,181,.6)' });
    const range = el('div', 'abs pill mono', root);
    css(range, { left: '80px', top: '880px', background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.2)', fontSize: '22px' });
    range.innerHTML = `<span style="width:22px;height:22px;display:inline-flex;color:#7ff3f8">${ICON.sheet}</span>#A239 → #A201 · 224 rekod`;
    const audit = el('div', 'abs pill', root);
    css(audit, { right: '80px', top: '868px', background: 'linear-gradient(90deg,#00adb5,#10b981)', color: '#fff', fontSize: '28px', padding: '16px 30px', boxShadow: '0 20px 50px rgba(16,185,129,.45)' });
    audit.innerHTML = `<span style="width:30px;height:30px;display:inline-flex">${ICON.shield}</span>100% Jejak Audit Telus (Audit Trail)`;

    return {
      render(t) {
        tf(badge, { o: E.outCubic(seg(t, 0.1, 0.5)), x: (1 - E.outCubic(seg(t, 0.1, 0.6))) * -30 });
        // Tajuk soalan
        const qOut = E.inCubic(seg(t, PDF - 0.2, 0.45));
        reveal(qeIn, t, 0.05, 0.6);
        reveal(qt1, t, 0.2, 0.7);
        reveal(qt2, t, T.pelaporan - 0.1, 0.6);
        tf(q, { y: -qOut * 160, o: 1 - qOut });
        q.style.display = qOut >= 1 ? 'none' : 'block';

        // Dosier PDF menggelongsor turun
        const dIn = spring(t - PDF, { k: 90, c: 14 });
        const dBack = E.inOutCubic(seg(t, XL, 0.7));
        const dOut = E.inCubic(seg(t, TAB1 - 0.3, 0.4));
        tf(dos, { y: (1 - dIn) * -1050, rx: (1 - dIn) * 25, x: -dBack * 120, ry: dBack * 22, s: lerp(1, 0.84, dBack), o: Math.min(1, seg(t, PDF, 0.15)) * lerp(1, 0.4, dBack) * (1 - dOut) });
        wrapP.style.display = t >= PDF && dOut < 1 ? 'block' : 'none';
        tf(hBil, { o: E.outCubic(seg(t, T.borang, 0.3)) * (0.65 + 0.35 * Math.sin(t * 6)) * (1 - dBack) });
        hSig.forEach((h, i) => tf(h, { o: E.outCubic(seg(t, T.ttd + i * 0.3, 0.25)) * (1 - dBack) }));
        const rOut = E.inCubic(seg(t, XL - 0.1, 0.4));
        pdfR.style.display = t >= PDF && rOut < 1 ? 'block' : 'none';
        const tg = spring(t - (T.pdf - 0.3), { k: 240, c: 14 });
        tf(pTag, { s: lerp(0.5, 1, tg), o: Math.min(1, seg(t, T.pdf - 0.3, 0.15)) });
        reveal(pT1, t, T.borang - 0.1, 0.7);
        reveal(pT2, t, T.automatik - 0.3, 0.7);
        tf(pdfR, { x: rOut * 300, o: 1 - rOut });
        items.forEach(({ at, r }) => {
          const p = spring(t - (at - 0.15), { k: 220, c: 16 });
          tf(r, { x: (1 - p) * 60, o: Math.min(1, seg(t, at - 0.15, 0.2)) });
        });
        const sl = E.outCubic(seg(t, T.ttd + 0.3, 0.4));
        tf(sigLbl, { y: (1 - sl) * 20, o: sl * (1 - rOut) });

        // Butang eksport + klik + fail
        const bIn = spring(t - XL, { k: 200, c: 15 });
        const bOut = E.inCubic(seg(t, T.paparan - 0.5, 0.4));
        const press = Math.max(0, 1 - Math.abs(t - T.klik) / 0.18);
        tf(xbtn, { s: lerp(0.6, 1, bIn) * (1 - press * 0.06), o: Math.min(1, seg(t, XL, 0.2)) * (1 - bOut) });
        xbtn.style.boxShadow = `0 30px 70px rgba(16,124,65,.5), 0 0 0 ${(14 * press).toFixed(1)}px rgba(74,222,128,.35)`;
        xbtn.style.display = t >= XL && bOut < 1 ? 'flex' : 'none';
        cursor.render(t, [{ t: XL, x: 1700, y: 900 }, { t: T.klik - 0.1, x: 1350, y: 500 }, { t: T.klik + 1.5, x: 1350, y: 500 }], [T.klik], Math.min(seg(t, XL, 0.3), 1 - seg(t, T.paparan - 0.6, 0.3)));
        const fp = spring(t - (T.klik + 0.3), { k: 230, c: 14 });
        tf(xfile, { y: (1 - fp) * 30, o: Math.min(1, seg(t, T.klik + 0.3, 0.2)) * (1 - bOut) });
        xfile.style.display = t > T.klik && bOut < 1 ? 'flex' : 'none';

        // Kipas dua tab
        const fIn = spring(t - (T.paparan - 0.3), { k: 150, c: 15 });
        const fOut = E.inCubic(seg(t, TAB1 - 0.1, 0.4));
        fan.style.display = t > T.paparan - 0.3 && fOut < 1 ? 'block' : 'none';
        tf(fanA, { x: -fIn * 330, ry: fIn * 18, r: -fIn * 4, y: (1 - fIn) * 200, o: Math.min(1, seg(t, T.paparan - 0.3, 0.2)) * (1 - fOut) });
        tf(fanB, { x: fIn * 330, ry: -fIn * 18, r: fIn * 4, y: (1 - fIn) * 200 + 60, o: Math.min(1, seg(t, T.paparan - 0.2, 0.2)) * (1 - fOut) });

        // Tab 1
        const a1 = spring(t - TAB1, { k: 150, c: 16 });
        const o1 = E.inCubic(seg(t, TAB2 - 0.3, 0.4));
        const on1 = t >= TAB1 && o1 < 1;
        [t1, k1.c, k2.c, cat].forEach((e) => (e.style.display = on1 ? '' : 'none'));
        tf(t1, { x: (1 - a1) * -260 - o1 * 300, ry: (1 - a1) * 20, o: Math.min(1, seg(t, TAB1, 0.2)) * (1 - o1) });
        const kp1 = spring(t - (T.dua2 - 0.3), { k: 200, c: 15 });
        tf(k1.c, { x: (1 - kp1) * 80 + o1 * 300, o: Math.min(1, seg(t, T.dua2 - 0.3, 0.2)) * (1 - o1) });
        k1.n.textContent = Math.round(E.outCubic(seg(t, T.dua2 - 0.2, 1.4)) * 224);
        const kp2 = spring(t - (T.direkodkan - 0.1), { k: 200, c: 15 });
        tf(k2.c, { x: (1 - kp2) * 80 + o1 * 300, o: Math.min(1, seg(t, T.direkodkan - 0.1, 0.2)) * (1 - o1) });
        k2.n.textContent = Math.round(E.outCubic(seg(t, T.direkodkan, 1.0)) * 221);
        const cp = spring(t - (T.bulanan - 0.2), { k: 180, c: 16 });
        tf(cat, { y: (1 - cp) * 60 + 0, x: o1 * 300, o: Math.min(1, seg(t, T.bulanan - 0.2, 0.2)) * (1 - o1) });
        cRows.forEach((r, i) => {
          const g = E.outQuint(seg(t, T.kategori + i * 0.12, 1.2));
          r.f.style.transform = `scaleX(${g.toFixed(4)})`;
          r.v.textContent = Math.round(r.n * g);
        });

        // Tab 2: imbasan jejak audit
        const a2 = spring(t - TAB2, { k: 150, c: 16 });
        const on2 = t >= TAB2;
        [t2, range, audit].forEach((e) => (e.style.display = on2 ? '' : 'none'));
        tf(t2, { y: (1 - a2) * 120, rx: (1 - a2) * -16, s: lerp(0.92, 1, a2), o: Math.min(1, seg(t, TAB2, 0.2)) });
        const sc = E.inOutCubic(seg(t, T.rekod - 0.2, 2.8));
        scan.style.top = (lerp(82, 750, sc) * X2).toFixed(1) + 'px';
        tf(scan, { o: Math.min(1, seg(t, T.rekod - 0.3, 0.2)) * (1 - seg(t, T.rekod + 2.7, 0.4)) });
        const rp = spring(t - (T.rekod - 0.1), { k: 220, c: 15 });
        tf(range, { y: (1 - rp) * 30, o: Math.min(1, seg(t, T.rekod - 0.1, 0.2)) });
        const ap = spring(t - (T.seratus - 0.2), { k: 240, c: 13 });
        tf(audit, { s: lerp(0.5, 1, ap), o: Math.min(1, seg(t, T.seratus - 0.2, 0.15)) });
      },
    };
  },
};
