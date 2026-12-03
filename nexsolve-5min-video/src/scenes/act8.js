// BABAK 8 — Rumusan Impak, ESG/SDG & Penutup Jenama
// 3 kad KPI kaca (spring + kiraan) -> "Digital. Pantas. Tepat." (banjir warna) ->
// kad penutup atas rakaman dron gerak perlahan: logo, www.nexsolve.my, tagline, kaki.
import { el, css, tf, seg, E, spring, lerp, maskText, reveal, ICON, FrameSeq } from '../lib.js';

export default {
  theme: 'dark',
  build({ root, b, img, preload, pending }) {
    const T = {
      secara: b('Secara'), mengurangkan: b('mengurangkan'), sembilan: b('sembilan'), peratus: b('peratus'),
      menghapuskan: b('menghapuskan'), seratus: b('seratus'), kertas: b('kertas'), esg: b('ESG'), sdg: b('SDG'),
      sdg9: b('sembilan', 1), belas: b('belas'), sambil: b('sambil'), keselamatan: b('keselamatan'),
      digital: b('Digital', 1), pantas: b('Pantas'), tepat: b('Tepat'), layari: b('Layari'), www: b('www'),
      nx: b('NeXsolve', 1), inovasi: b('Inovasi'), ssm: b('Suruhanjaya'), end: b.dur,
    };
    const KIN = T.digital - 0.35, END = T.layari - 0.45;

    root.classList.add('bg-navy');
    el('div', 'full grid-dark', root);

    // ---------- KPI ----------
    const kHead = el('div', 'abs', root);
    css(kHead, { left: 0, right: 0, top: '120px', textAlign: 'center' });
    const kEye = el('div', 'mono', kHead);
    css(kEye, { fontSize: '21px', letterSpacing: '.24em', color: '#7ff3f8', marginBottom: '16px' });
    const kEyeIn = maskText(kEye, 'RUMUSAN IMPAK · ESG · SDG');
    const kT = el('div', '', kHead);
    css(kT, { fontSize: '70px', fontWeight: 800, letterSpacing: '-.02em' });
    const kT1 = maskText(kT, 'Transformasi digital, ');
    const kT2 = maskText(kT, 'terbukti.');
    css(kT2, { color: '#34d399' });
    const deck = el('div', 'full', root);
    css(deck, { perspective: '1800px' });
    const KP = [
      { at: T.mengurangkan - 0.3, col: '#ef4444', icon: 'clock', big: '', unit: 'DOWNTIME', sub: 'Pencegahan Kegagalan Berantai' },
      { at: T.menghapuskan - 0.3, col: '#10b981', icon: 'leaf', big: '', unit: 'BEBAS KERTAS', sub: 'Dasar Pejabat Hijau SSM' },
      { at: T.sambil - 0.3, col: '#00adb5', icon: 'coin', big: 'RM 0.00', unit: 'KOS PEMBANGUNAN', sub: '100% Inovasi In-House KIK RESOLVE-X' },
    ];
    const cards = KP.map((k, i) => {
      const c = el('div', 'abs glass', deck);
      css(c, { left: 135 + i * 570 + 'px', top: '330px', width: '510px', height: '440px', padding: '40px 40px', borderRadius: '34px', transformOrigin: '50% 100%' });
      c.innerHTML = `<div style="width:84px;height:84px;border-radius:22px;background:${k.col}26;color:${k.col};display:flex;align-items:center;justify-content:center"><span style="width:46px;height:46px;display:inline-flex">${ICON[k.icon]}</span></div>
        <div class="n mono" style="font-size:86px;font-weight:700;margin-top:34px;line-height:1;color:#fff;text-shadow:0 0 30px ${k.col}88">${k.big}</div>
        <div style="font-size:30px;font-weight:800;margin-top:18px;letter-spacing:.04em;color:${k.col}">${k.unit}</div>
        <div style="font-size:21px;font-weight:600;margin-top:10px;color:rgba(255,255,255,.75)">${k.sub}</div>
        <div class="chips" style="display:flex;gap:10px;margin-top:20px"></div>`;
      return { ...k, c, n: c.querySelector('.n'), chips: c.querySelector('.chips') };
    });
    const CH = [[T.esg, 'ESG'], [T.sdg9, 'SDG 9'], [T.belas, 'SDG 12']].map(([at, txt]) => {
      const c = el('div', 'chip mono', cards[1].chips);
      css(c, { background: 'rgba(16,185,129,.18)', border: '1px solid #10b981', color: '#a7f3d0', fontSize: '19px', padding: '8px 14px' });
      c.textContent = txt;
      return { at, c };
    });
    const safe = el('div', 'abs pill', root);
    css(safe, { left: '50%', top: '820px', background: 'rgba(37,99,235,.18)', border: '1px solid rgba(96,165,250,.6)', color: '#dbeafe', fontSize: '24px', padding: '14px 26px' });
    safe.innerHTML = `<span style="width:26px;height:26px;display:inline-flex;color:#60a5fa">${ICON.shield}</span>Keselamatan setiap pengguna ruang awam terpelihara`;

    // ---------- Kinetik: Digital. Pantas. Tepat. ----------
    const KW = [[T.digital, 'Digital.', '#00adb5'], [T.pantas, 'Pantas.', '#10b981'], [T.tepat, 'Tepat.', '#2563eb']];
    const kin = KW.map(([at, txt, col]) => {
      const f = el('div', 'full center', root);
      css(f, { background: `radial-gradient(1200px 800px at 50% 45%, ${col} 0%, ${col}cc 40%, #090d16 120%)` });
      const w = el('div', '', f);
      css(w, { fontSize: '250px', fontWeight: 800, letterSpacing: '-.04em', color: '#fff', textShadow: '0 20px 60px rgba(0,0,0,.3)' });
      w.textContent = txt;
      return { at, f, w };
    });

    // ---------- Kad penutup ----------
    const endc = el('div', 'full', root);
    const drone = new FrameSeq(endc, '/cache/frames/drone', 651, 30);
    const tint = el('div', 'full', endc);
    css(tint, { background: 'linear-gradient(180deg, rgba(9,13,22,.82), rgba(9,13,22,.62) 45%, rgba(9,13,22,.9)), radial-gradient(900px 600px at 50% 40%, rgba(0,173,181,.18), transparent 70%)' });
    const logos = el('div', 'abs center', endc);
    css(logos, { left: 0, right: 0, top: '120px', gap: '40px' });
    const lg1 = el('div', 'glass center', logos);
    css(lg1, { width: '250px', height: '250px', borderRadius: '36px', position: 'relative', overflow: 'hidden' });
    const ir = el('div', 'iris', lg1);
    css(ir, { left: '-40px', top: '-40px', width: '330px', height: '330px' });
    const l1 = el('img', '', lg1); l1.src = img('logoNexsolve'); preload.push(l1);
    css(l1, { width: '200px', position: 'relative' });
    const xx = el('div', 'mono', logos);
    css(xx, { fontSize: '40px', color: 'rgba(255,255,255,.5)' });
    xx.textContent = '×';
    const lg2 = el('div', 'glass center', logos);
    css(lg2, { width: '310px', height: '250px', borderRadius: '36px' });
    const l2 = el('img', '', lg2); l2.src = img('logoResolvex'); preload.push(l2);
    css(l2, { width: '250px' });
    const ttl = el('div', 'abs', endc);
    css(ttl, { left: 0, right: 0, top: '420px', textAlign: 'center', fontSize: '130px', fontWeight: 800, letterSpacing: '-.03em', lineHeight: 1.05 });
    const tA = maskText(ttl, 'Ne');
    const tX = maskText(ttl, 'X');
    css(tX, { color: '#00adb5' });
    const tB = maskText(ttl, 'solve');
    const tag = el('div', 'abs center', endc);
    css(tag, { left: 0, right: 0, top: '600px', gap: '26px', fontSize: '36px', fontWeight: 800 });
    const tags = [['Digital.', '#00adb5'], ['Pantas.', '#10b981'], ['Tepat.', '#60a5fa']].map(([w, c]) => {
      const s = el('span', '', tag);
      s.innerHTML = `<span style="color:${c}">●</span> ${w}`;
      return s;
    });
    const url = el('div', 'abs pill mono', endc);
    css(url, { left: '50%', top: '690px', background: 'linear-gradient(90deg,#00adb5,#10b981)', color: '#fff', fontSize: '36px', padding: '18px 36px', boxShadow: '0 0 60px rgba(0,173,181,.55)' });
    url.innerHTML = `<span style="width:38px;height:38px;display:inline-flex">${ICON.globe}</span><span class="u"></span>`;
    const urlT = url.querySelector('.u');
    const foot = el('div', 'abs', endc);
    css(foot, { left: 0, right: 0, top: '860px', textAlign: 'center', fontSize: '22px', fontWeight: 600, color: 'rgba(255,255,255,.78)', letterSpacing: '.02em' });
    foot.innerHTML = 'Kumpulan Inovatif &amp; Kreatif (KIK) <b style="color:#fff">RESOLVE-X</b> &nbsp;•&nbsp; Suruhanjaya Syarikat Malaysia (SSM) Negeri Perak';
    const black = el('div', 'full', root);
    css(black, { background: '#000' });

    return {
      render(t) {
        // KPI
        const kOut = E.inCubic(seg(t, KIN - 0.35, 0.4));
        reveal(kEyeIn, t, 0.1, 0.6);
        reveal(kT1, t, 0.3, 0.8);
        reveal(kT2, t, 2.0, 0.7);
        tf(kHead, { o: 1 - kOut, y: -kOut * 60 });
        cards.forEach((k, i) => {
          const p = spring(t - k.at, { k: 150, c: 14 });
          tf(k.c, { y: (1 - p) * 240, rx: (1 - p) * 40, s: lerp(0.85, 1, p) * lerp(1, 0.9, kOut), o: Math.min(1, seg(t, k.at, 0.2)) * (1 - kOut) });
        });
        const v1 = E.outCubic(seg(t, T.sembilan - 0.1, T.peratus - T.sembilan + 0.3)) * 92.7;
        cards[0].n.textContent = `-${v1.toFixed(1)}%`;
        const v2 = E.outCubic(seg(t, T.seratus - 0.1, 0.9)) * 100;
        cards[1].n.textContent = `${Math.round(v2)}%`;
        const c3 = spring(t - (T.sambil - 0.1), { k: 260, c: 12 });
        tf(cards[2].n, { s: lerp(0.4, 1, c3) });
        cards[2].n.style.transformOrigin = 'left center';
        CH.forEach(({ at, c }) => {
          const p = spring(t - (at - 0.1), { k: 280, c: 14 });
          tf(c, { s: lerp(0.4, 1, p), o: Math.min(1, seg(t, at - 0.1, 0.12)) });
        });
        const sp = spring(t - (T.keselamatan - 0.2), { k: 200, c: 15 });
        tf(safe, { x: -safe.offsetWidth / 2, y: (1 - sp) * 30, o: Math.min(1, seg(t, T.keselamatan - 0.2, 0.2)) * (1 - kOut) });

        // Kinetik: setiap perkataan dibanjiri dari tengah
        kin.forEach((k, i) => {
          const nxt = kin[i + 1];
          const a = k.at - 0.3, z = nxt ? nxt.at - 0.3 : END + 0.6;
          const vis = t >= a && t < z;
          k.f.style.display = vis ? 'flex' : 'none';
          if (!vis) return;
          const fl = E.inOutCubic(seg(t, a, 0.45));
          k.f.style.clipPath = `circle(${(fl * 1150).toFixed(1)}px at 960px 540px)`;
          const w = spring(t - (k.at - 0.12), { k: 240, c: 16 });
          tf(k.w, { s: lerp(1.4, 1, w), blur: Math.max(0, (1 - w) * 14), o: Math.min(1, seg(t, k.at - 0.12, 0.12)) });
        });

        // Kad penutup (iris terbuka)
        const eo = E.inOutCubic(seg(t, END, 0.7));
        endc.style.display = eo > 0 ? 'block' : 'none';
        if (eo > 0) {
          endc.style.clipPath = `circle(${(eo * 1150).toFixed(1)}px at 960px 540px)`;
          drone.set(4 + Math.max(0, t - END) * 0.42, pending);
          tf(drone.box, { s: 1.06 + Math.max(0, t - END) * 0.004 });
          [lg1, lg2].forEach((l, i) => {
            const p = spring(t - (END + 0.3 + i * 0.25), { k: 200, c: 13 });
            tf(l, { s: lerp(0.4, 1, p), o: Math.min(1, seg(t, END + 0.3 + i * 0.25, 0.2)) });
          });
          tf(xx, { o: E.outCubic(seg(t, END + 0.6, 0.3)) });
          ir.style.transform = `rotate(${(t * 40) % 360}deg)`;
          reveal(tA, t, T.nx - 0.25, 0.7);
          reveal(tX, t, T.nx - 0.15, 0.7);
          reveal(tB, t, T.nx - 0.05, 0.7);
          tags.forEach((s, i) => tf(s, { o: E.outCubic(seg(t, END + 0.5 + i * 0.2, 0.3)), y: (1 - E.outCubic(seg(t, END + 0.5 + i * 0.2, 0.4))) * 16 }));
          const up = spring(t - (T.www - 0.2), { k: 220, c: 14 });
          tf(url, { x: -url.offsetWidth / 2, s: lerp(0.6, 1, up), o: Math.min(1, seg(t, T.www - 0.2, 0.15)) });
          const n = Math.round(15 * Math.min(1, Math.max(0, (t - T.www) / 1.1)));
          urlT.textContent = 'www.nexsolve.my'.slice(0, Math.max(n, 0)) || ' ';
          url.style.boxShadow = `0 0 ${(50 + 20 * Math.sin(t * 3)).toFixed(0)}px rgba(0,173,181,.55)`;
          tf(foot, { o: E.outCubic(seg(t, T.ssm - 0.4, 0.6)), y: (1 - E.outCubic(seg(t, T.ssm - 0.4, 0.7))) * 16 });
        }
        tf(black, { o: E.inOutCubic(seg(t, T.end - 1.0, 1.0)) });
      },
    };
  },
};
