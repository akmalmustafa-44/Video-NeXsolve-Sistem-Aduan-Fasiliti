// BABAK 3 — Kebolehsuaian Multi-Sektor (skop abstrak rasmi)
// Tema cerah. Rangka kad muncul -> 3 kad sektor diisi mengikut narasi (karusel 2.5D) ->
// kad bertumpu menjadi kad hab "Menara SSM Perak — 7 Agensi Strata" + lencana RM 0.00.
import { el, css, tf, seg, E, spring, lerp, maskText, reveal, ICON } from '../lib.js';

const SECTORS = [
  { key: 'mall', beat: 'pusat', color: '#00adb5', tint: 'rgba(0,173,181,.12)', tag: 'SHOPPING MALL', title: 'Pusat Beli-Belah',
    desc: 'Pemantauan penyelenggaraan tandas & kemudahan pengunjung', pill: 'Dipantau masa nyata', pillIcon: 'eye' },
  { key: 'market', beat: 'pasar', color: '#f59e0b', tint: 'rgba(245,158,11,.14)', tag: 'PASAR BASAH AWAM', title: 'Pasar Basah Awam',
    desc: 'Tindakan pantas isu lantai licin — elak kemalangan tergelincir', pill: 'Lantai licin · Tindakan pantas', pillIcon: 'alert' },
  { key: 'park', beat: 'taman', color: '#10b981', tint: 'rgba(16,185,129,.13)', tag: 'THEME PARK', title: 'Taman Tema',
    desc: 'Baik pulih segera kemudahan rekreasi yang rosak', pill: 'Baik pulih segera', pillIcon: 'wrench' },
];
const AGENCIES = [
  ['SSM', '#2563eb'], ['MyIPO', '#7c3aed'], ['JPPH', '#0891b2'], ['JANM', '#ea580c'],
  ['Jabatan Mufti Negeri Perak', '#059669'], ['Koperasi SSM', '#db2777'], ['Orang Awam', '#475569'],
];
const ICONS = { mall: ICON.mall, market: ICON.market, park: ICON.park };

export default {
  theme: 'light',
  build({ root, b, img, preload }) {
    const T = {
      adapt: b('diadaptasi'), menara: b('Menara'), tujuh: b('tujuh'), dibina: b('dibina'), kos: b('kos'), end: b.dur,
    };
    SECTORS.forEach((s) => { s.t = b(s.beat) - 0.25; });
    const MERGE = T.menara - 0.45;

    root.classList.add('bg-paper');
    el('div', 'full grid-light', root);

    const badge = el('div', 'badge light', root);
    badge.innerHTML = '<span class="num">03</span><span class="txt">ADAPTASI MULTI-SEKTOR · SKOP ABSTRAK</span>';

    // Tajuk
    const head = el('div', 'abs', root);
    css(head, { left: '110px', top: '128px', color: 'var(--ink)' });
    const h1 = el('div', '', head);
    css(h1, { fontSize: '62px', fontWeight: 800, letterSpacing: '-.02em', lineHeight: 1.12 });
    const ha = maskText(h1, 'Satu platform fleksibel.');
    const h2 = el('div', '', head);
    css(h2, { fontSize: '62px', fontWeight: 800, letterSpacing: '-.02em', lineHeight: 1.12, color: '#008a91' });
    const hb = maskText(h2, 'Mana-mana lokasi tumpuan ramai.');

    // Karusel kad
    const stageEl = el('div', 'full', root);
    css(stageEl, { perspective: '1800px', perspectiveOrigin: '960px 620px' });
    const W = 480, H = 500, CX = [470, 960, 1450], CY = 640;
    const cards = SECTORS.map((s, i) => {
      const c = el('div', 'abs', stageEl);
      css(c, { left: CX[i] - W / 2 + 'px', top: CY - H / 2 + 'px', width: W + 'px', height: H + 'px', transformStyle: 'preserve-3d' });
      const skel = el('div', 'full', c);
      css(skel, { borderRadius: '28px', border: '2.5px dashed rgba(15,23,42,.18)', background: 'rgba(255,255,255,.35)' });
      const body = el('div', 'full glass-light', c);
      css(body, { padding: '40px 40px 36px', display: 'flex', flexDirection: 'column' });
      const glow = el('div', 'full', c);
      css(glow, { borderRadius: '28px', boxShadow: `0 0 0 3px ${s.color}, 0 30px 80px ${s.color}55`, pointerEvents: 'none' });
      const icon = el('div', 'center', body);
      css(icon, { width: '96px', height: '96px', borderRadius: '26px', background: s.tint, color: s.color });
      icon.innerHTML = ICONS[s.key];
      css(icon.firstChild, { width: '56px', height: '56px' });
      const tag = el('div', 'mono', body);
      css(tag, { marginTop: '28px', fontSize: '16px', letterSpacing: '.16em', color: s.color, fontWeight: 700 });
      tag.textContent = s.tag;
      const title = el('div', '', body);
      css(title, { marginTop: '8px', fontSize: '40px', fontWeight: 800, color: 'var(--ink)', letterSpacing: '-.01em' });
      title.textContent = s.title;
      const desc = el('div', '', body);
      css(desc, { marginTop: '14px', fontSize: '23px', fontWeight: 600, lineHeight: 1.4, color: 'var(--slate)' });
      desc.textContent = s.desc;
      el('div', '', body).style.flex = '1';
      const pill = el('div', 'pill', body);
      css(pill, { alignSelf: 'flex-start', background: s.tint, color: s.color, fontSize: '19px' });
      pill.innerHTML = ICON[s.pillIcon] + `<span>${s.pill}</span>`;
      const dot = el('span', '', pill);
      css(dot, { width: '10px', height: '10px', borderRadius: '50%', background: s.color, marginLeft: '2px' });
      const track = el('div', '', body);
      css(track, { marginTop: '22px', height: '8px', borderRadius: '4px', background: 'rgba(15,23,42,.07)', overflow: 'hidden' });
      const fill = el('div', '', track);
      css(fill, { height: '100%', width: '100%', borderRadius: '4px', background: s.color, transformOrigin: 'left center' });
      return { c, skel, body, glow, pill, dot, fill, s };
    });

    // Kad hab Menara SSM Perak
    const hub = el('div', 'abs glass-light', root);
    css(hub, { left: '300px', top: '300px', width: '1320px', height: '600px', padding: '44px', display: 'flex', gap: '48px' });
    const hubImgBox = el('div', 'shot', hub);
    css(hubImgBox, { width: '400px', height: '512px', flex: 'none', borderRadius: '22px', boxShadow: '0 20px 50px rgba(15,23,42,.25)' });
    const hubImg = el('img', 'full cover', hubImgBox); hubImg.src = img('bangunan1'); preload.push(hubImg);
    const hc = el('div', '', hub);
    css(hc, { flex: 1, color: 'var(--ink)', paddingTop: '6px' });
    const hEye = el('div', 'mono', hc);
    css(hEye, { fontSize: '18px', letterSpacing: '.18em', color: '#008a91', fontWeight: 700 });
    const hEyeIn = maskText(hEye, 'HAB UTAMA · PERAK');
    const hT = el('div', '', hc);
    css(hT, { fontSize: '64px', fontWeight: 800, letterSpacing: '-.02em', marginTop: '10px' });
    const hTIn = maskText(hT, 'Menara SSM Perak');
    const hS = el('div', '', hc);
    css(hS, { fontSize: '30px', fontWeight: 700, color: 'var(--slate)', marginTop: '8px' });
    const hS1 = maskText(hS, '7 Agensi Strata');
    const hS2 = maskText(hS, ' · 1 Bumbung Digital');
    const chips = el('div', '', hc);
    css(chips, { display: 'flex', flexWrap: 'wrap', gap: '14px', marginTop: '30px' });
    const chipEls = AGENCIES.map(([name, color]) => {
      const ch = el('div', 'chip', chips);
      css(ch, { background: '#fff', border: '1.5px solid rgba(15,23,42,.1)', color: 'var(--ink)', boxShadow: '0 6px 16px rgba(15,23,42,.06)' });
      ch.innerHTML = `<span style="width:12px;height:12px;border-radius:50%;background:${color};flex:none"></span>${name}`;
      return ch;
    });
    const rm = el('div', 'pill', hc);
    css(rm, { marginTop: '34px', background: 'linear-gradient(90deg,#059669,#10b981)', color: '#fff', fontSize: '24px', padding: '14px 26px', boxShadow: '0 16px 40px rgba(16,185,129,.35)' });
    rm.innerHTML = ICON.check + '<span>100% In-House</span><span style="opacity:.6">·</span><span>Kos Pembangunan</span><span class="mono" style="font-weight:700">RM 0.00</span>';

    return {
      render(t) {
        reveal(ha, t, 0.1, 0.9, MERGE, 0.45);
        reveal(hb, t, T.adapt - 0.2, 0.9, MERGE, 0.45);
        tf(badge, { o: E.outCubic(seg(t, 0, 0.5)), x: (1 - E.outCubic(seg(t, 0, 0.6))) * -30 });

        // Kad aktif = sektor terakhir yang telah disebut
        let active = -1;
        SECTORS.forEach((s, i) => { if (t >= s.t) active = i; });
        cards.forEach((k, i) => {
          const sk = E.outCubic(seg(t, T.adapt + i * 0.18, 0.5));
          const fillIn = spring(t - k.s.t, { k: 170, c: 16 });
          const isA = i === active ? 1 : 0;
          // peralihan halus status aktif (0.35 s)
          const aOn = i === active ? E.outCubic(seg(t, k.s.t, 0.35)) : (active > i ? 1 - E.outCubic(seg(t, SECTORS[active].t, 0.35)) : 0);
          const off = i - (active < 0 ? 1 : active);
          const ry = active < 0 ? 0 : -off * 7 * (1 - aOn);
          // tumpuan ke pusat semasa gabungan
          const m = E.inOutCubic(seg(t, MERGE + i * 0.07, 0.75));
          const x = lerp(0, 960 - CX[i], m);
          const y = lerp(-aOn * 18, 0, m);
          const s = lerp(lerp(0.94, 1.05, aOn), 0.35, m);
          tf(k.c, { x, y, z: aOn * 40, ry: lerp(ry, 0, m), s, o: Math.max(sk, 0) * (1 - E.inCubic(seg(t, MERGE + 0.35 + i * 0.07, 0.45))) });
          tf(k.skel, { o: 1 - Math.min(1, seg(t, k.s.t, 0.3)) });
          tf(k.body, { s: lerp(0.9, 1, fillIn), o: Math.min(1, seg(t, k.s.t, 0.25)) });
          tf(k.glow, { o: aOn * Math.min(1, seg(t, k.s.t, 0.3)) });
          const pulse = 0.5 + 0.5 * Math.sin((t - k.s.t) * 6);
          tf(k.dot, { s: 1 + isA * pulse * 0.5, o: 0.5 + 0.5 * (isA ? pulse : 0.2) });
          tf(k.fill, { sx: E.outCubic(seg(t, k.s.t + 0.6, 2.4)), o: 1 });
          tf(k.pill, { x: (1 - E.outBack(seg(t, k.s.t + 0.45, 0.5))) * -20, o: Math.min(1, seg(t, k.s.t + 0.45, 0.25)) });
        });

        // Hab
        const hp = spring(t - (MERGE + 0.55), { k: 150, c: 16 });
        tf(hub, { s: lerp(0.6, 1, hp), y: (1 - hp) * 40, o: Math.min(1, seg(t, MERGE + 0.55, 0.3)) * (1 - E.inCubic(seg(t, T.end - 0.5, 0.5))) });
        reveal(hEyeIn, t, MERGE + 0.75, 0.8);
        reveal(hTIn, t, MERGE + 0.85, 0.9);
        reveal(hS1, t, T.tujuh - 0.15, 0.8);
        reveal(hS2, t, T.tujuh + 0.4, 0.8);
        chipEls.forEach((ch, i) => {
          const p = spring(t - (T.tujuh + 0.25 + i * 0.13), { k: 260, c: 15 });
          tf(ch, { s: lerp(0.5, 1, p), y: (1 - p) * 16, o: Math.min(1, seg(t, T.tujuh + 0.25 + i * 0.13, 0.15)) });
        });
        const rp = spring(t - (T.dibina - 0.1), { k: 210, c: 13 });
        tf(rm, { s: lerp(0.6, 1, rp), o: Math.min(1, seg(t, T.dibina - 0.1, 0.2)) });
      },
    };
  },
};
