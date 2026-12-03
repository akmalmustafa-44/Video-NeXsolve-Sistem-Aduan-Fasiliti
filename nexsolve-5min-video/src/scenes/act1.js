// BABAK 1 — Pengenalan Sinematik & Visi NeXsolve
// Dron (gerak perlahan) -> tajuk "Menara SSM Perak" -> morf ke render bangunan ->
// banjir bulatan cyan-emerald -> kad kaca logo NeXsolve + Resolve-X (spring), tajuk bertopeng.
import { el, css, tf, seg, E, spring, win, lerp, maskText, reveal, FrameSeq } from '../lib.js';

export default {
  theme: 'dark',
  build({ root, b, img, preload, pending }) {
    const T = {
      menara: b('Menara'), sebalik: b('Di'), kepantasan: b('kepantasan'), keselamatan: b('keselamatan'),
      kenal: b('Memperkenalkan'), nx: b('NeXsolve'), sistem: b('sistem'), tiket: b('tiket'),
      digital: b('digital'), kumpulan: b('Kumpulan'), resolve: b('Resolve'), ssm: b('SSM'), end: b.dur,
    };
    const HERO = T.kenal - 0.35; // banjir bermula sedikit sebelum "Memperkenalkan"

    // --- Lapisan 1: rakaman dron ---
    const drone = new FrameSeq(root, '/cache/frames/drone', 651, 30);
    const shade = el('div', 'full', root);
    css(shade, { background: 'linear-gradient(180deg, rgba(9,13,22,.35) 0%, rgba(9,13,22,.05) 35%, rgba(9,13,22,.55) 72%, rgba(9,13,22,.92) 100%), radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(0,0,0,.55) 100%)' });

    // --- Lapisan 2: tajuk pembukaan ---
    const open = el('div', 'abs', root);
    css(open, { left: '110px', bottom: '200px' });
    const eyebrow = el('div', 'mono', open);
    css(eyebrow, { fontSize: '22px', letterSpacing: '.18em', color: 'rgba(255,255,255,.85)', marginBottom: '22px' });
    const eyeIn = maskText(eyebrow, 'SURUHANJAYA SYARIKAT MALAYSIA · NEGERI PERAK');
    const title = el('div', '', open);
    css(title, { fontSize: '124px', fontWeight: 800, lineHeight: 1.05, letterSpacing: '-.02em' });
    const words = ['Menara', ' SSM', ' Perak'].map((w) => maskText(title, w));
    const rule = el('div', '', open);
    css(rule, { height: '6px', width: '360px', marginTop: '26px', borderRadius: '3px', background: 'linear-gradient(90deg,var(--cyan),var(--emerald))', transformOrigin: 'left center' });

    // --- Lapisan 3: morf ke render bangunan ---
    const morph = el('div', 'full', root);
    css(morph, { perspective: '1800px' });
    const big = el('div', 'abs shot', morph);
    css(big, { left: '1150px', top: '150px', width: '540px', height: '625px' });
    const bigImg = el('img', 'full cover', big); bigImg.src = img('bangunan1'); preload.push(bigImg);
    const small = el('div', 'abs shot', morph);
    css(small, { left: '930px', top: '600px', width: '440px', height: '246px' });
    const smallImg = el('img', 'full cover', small); smallImg.src = img('bangunan'); preload.push(smallImg);
    const kw = el('div', 'abs', morph);
    css(kw, { left: '110px', top: '330px', width: '820px' });
    const kw1 = el('div', '', kw);
    css(kw1, { fontSize: '76px', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-.015em' });
    const k1 = maskText(kw1, 'Kepantasan');
    el('br', '', kw1);
    const k2 = maskText(kw1, 'penyelenggaraan');
    const kw2 = el('div', '', kw);
    css(kw2, { fontSize: '54px', fontWeight: 700, marginTop: '26px', color: 'rgba(255,255,255,.9)' });
    const k3 = maskText(kw2, '= ');
    const k4 = maskText(kw2, 'keselamatan');
    k4.style.color = 'var(--emerald)';
    const k5 = maskText(kw2, ' pengguna');

    // --- Lapisan 4: hero (banjir bulatan) ---
    const ring = el('div', 'abs', root);
    css(ring, { left: '470px', top: '480px', width: '10px', height: '10px', marginLeft: '-5px', marginTop: '-5px', borderRadius: '50%', border: '6px solid var(--cyan)', boxShadow: '0 0 40px var(--cyan), inset 0 0 40px var(--emerald)' });
    const hero = el('div', 'full', root);
    const heroBg = el('div', 'full', hero);
    css(heroBg, { background: 'radial-gradient(1200px 800px at 30% 40%, rgba(15,44,89,.88), rgba(9,13,22,.94) 70%)' });
    el('div', 'full grid-dark', hero);

    const card = el('div', 'abs', hero);
    css(card, { left: '250px', top: '260px', width: '440px', height: '440px' });
    const iris = el('div', 'iris', card);
    css(iris, { left: '-70px', top: '-70px', width: '580px', height: '580px' });
    const glass = el('div', 'full glass center', card);
    const logo = el('img', '', glass); logo.src = img('logoNexsolve'); preload.push(logo);
    css(logo, { width: '340px', height: 'auto' });

    const col = el('div', 'abs', hero);
    css(col, { left: '800px', top: '250px', width: '1020px' });
    const he = el('div', 'mono', col);
    css(he, { fontSize: '24px', letterSpacing: '.2em', color: 'var(--cyan)', marginBottom: '8px' });
    const heIn = maskText(he, 'MEMPERKENALKAN');
    const ht = el('div', '', col);
    css(ht, { display: 'flex', alignItems: 'flex-end', gap: '26px' });
    const htText = el('div', '', ht);
    css(htText, { fontSize: '150px', fontWeight: 800, lineHeight: 1.0, letterSpacing: '-.03em' });
    const nx1 = maskText(htText, 'Ne');
    const nx2 = maskText(htText, 'X');
    nx2.style.color = 'var(--cyan)';
    const nx3 = maskText(htText, 'solve');
    const ver = el('div', 'mono pill', ht);
    css(ver, { fontSize: '30px', marginBottom: '26px', background: 'rgba(0,173,181,.16)', border: '1px solid rgba(0,173,181,.6)', color: '#7ff3f8', padding: '8px 18px' });
    ver.textContent = 'v2.1';
    const hs = el('div', '', col);
    css(hs, { fontSize: '44px', fontWeight: 700, lineHeight: 1.25, marginTop: '22px', color: 'rgba(255,255,255,.92)' });
    const s1 = maskText(hs, 'Sistem Aduan & Pengurusan');
    el('br', '', hs);
    const s2 = maskText(hs, 'Tiket Fasiliti ');
    const s3 = maskText(hs, 'Pintar');
    s3.style.color = 'var(--emerald)';

    const rx = el('div', 'abs', hero);
    css(rx, { left: '800px', top: '660px', width: '760px', height: '170px' });
    const rxIris = el('div', 'iris', rx);
    css(rxIris, { left: '-30px', top: '-60px', width: '300px', height: '300px', opacity: '.35' });
    const rxGlass = el('div', 'full glass', rx);
    css(rxGlass, { display: 'flex', alignItems: 'center', gap: '26px', padding: '0 30px', borderRadius: '26px' });
    const rxLogo = el('img', '', rxGlass); rxLogo.src = img('logoResolvex'); preload.push(rxLogo);
    css(rxLogo, { width: '150px', height: 'auto', flex: 'none' });
    const rxText = el('div', '', rxGlass);
    rxText.innerHTML = `<div style="font-size:36px;font-weight:800;letter-spacing:.02em">KIK RESOLVE-X</div>
      <div style="font-size:21px;font-weight:600;color:rgba(255,255,255,.75);margin-top:6px">Kumpulan Inovatif &amp; Kreatif · SSM Negeri Perak</div>`;

    return {
      render(t) {
        // Dron: gerak perlahan 0.78x, tolak masuk Ken Burns yang perlahan.
        drone.set(1.0 + t * 0.78, pending);
        const push = E.inOutCubic(seg(t, 0, HERO + 1));
        const toMorph = E.inOutCubic(seg(t, T.kepantasan - 0.6, 1.2));
        const toHero = E.outCubic(seg(t, HERO, 1.2));
        tf(drone.box, { s: 1.06 + push * 0.12, x: -push * 30, blur: toMorph * 6 + toHero * 8, bright: 1 - toMorph * 0.35 - toHero * 0.2 });
        shade.style.opacity = (1 - toMorph * 0.2).toFixed(3);

        // Tajuk pembukaan
        const outOpen = T.kepantasan - 0.5;
        reveal(eyeIn, t, 0.35, 0.9, outOpen, 0.45);
        words.forEach((w, i) => reveal(w, t, T.menara - 0.1 + i * 0.14, 0.9, outOpen + i * 0.05, 0.45));
        tf(rule, { sx: E.outExpo(seg(t, T.menara + 0.5, 1.0)) * (1 - E.inCubic(seg(t, outOpen, 0.4))), o: 1 });

        // Morf bangunan + kata kunci
        const mIn = spring(t - (T.kepantasan - 0.4), { k: 120, c: 16 });
        const mOut = E.inCubic(seg(t, HERO - 0.1, 0.6));
        const bigO = Math.min(1, seg(t, T.kepantasan - 0.4, 0.4)) * (1 - mOut);
        tf(big, { x: (1 - mIn) * 420, ry: lerp(-34, -10, mIn) - t * 0.25, rx: 2, s: lerp(0.92, 1, mIn) + mOut * 0.1, o: bigO });
        const sIn = spring(t - (T.kepantasan + 0.05), { k: 120, c: 16 });
        tf(small, { x: (1 - sIn) * 520, y: (1 - sIn) * 40, ry: lerp(-30, -6, sIn), s: lerp(0.9, 1, sIn) + mOut * 0.1, o: Math.min(1, seg(t, T.kepantasan + 0.05, 0.4)) * (1 - mOut) });
        reveal(k1, t, T.kepantasan, 0.8, HERO, 0.4);
        reveal(k2, t, T.kepantasan + 0.35, 0.8, HERO, 0.4);
        reveal(k3, t, T.keselamatan - 0.25, 0.7, HERO, 0.4);
        reveal(k4, t, T.keselamatan - 0.1, 0.8, HERO, 0.4);
        reveal(k5, t, T.keselamatan + 0.25, 0.8, HERO, 0.4);

        // Banjir bulatan cyan-emerald -> hero
        const f = E.inOutExpo(seg(t, HERO, 1.0));
        const R = f * 2300;
        hero.style.clipPath = `circle(${R.toFixed(1)}px at 470px 480px)`;
        hero.style.visibility = R < 1 ? 'hidden' : 'visible';
        tf(ring, { s: (R * 2 + 30) / 10, o: f > 0 && f < 1 ? Math.min(1, (1 - f) * 2.5) : 0 });

        // Kad logo NeXsolve (spring pop) + kilauan berputar
        const cp = spring(t - T.nx + 0.25, { k: 200, c: 15 });
        tf(card, { s: lerp(0.55, 1, cp), rx: (1 - cp) * 14, o: Math.min(1, seg(t, T.nx - 0.25, 0.25)) });
        tf(iris, { r: t * 28, s: 1 + Math.sin(t * 1.3) * 0.04, o: 0.5 * Math.min(1, seg(t, T.nx, 0.8)) });

        reveal(heIn, t, T.kenal, 0.8);
        reveal(nx1, t, T.nx - 0.05, 0.9);
        reveal(nx2, t, T.nx + 0.07, 0.9);
        reveal(nx3, t, T.nx + 0.19, 0.9);
        const vp = spring(t - (T.nx + 0.5), { k: 260, c: 14 });
        tf(ver, { s: lerp(0.4, 1, vp), o: Math.min(1, seg(t, T.nx + 0.5, 0.2)) });
        reveal(s1, t, T.sistem - 0.05, 0.9);
        reveal(s2, t, T.tiket - 0.05, 0.9);
        reveal(s3, t, T.digital - 0.1, 0.9);

        // Kad Resolve-X
        const rp = spring(t - (T.kumpulan - 0.1), { k: 190, c: 15 });
        tf(rx, { y: (1 - rp) * 60, s: lerp(0.8, 1, rp), o: Math.min(1, seg(t, T.kumpulan - 0.1, 0.3)) });
        tf(rxIris, { r: -t * 35, o: 0.35 * Math.min(1, seg(t, T.kumpulan, 0.8)) });

        // Keluar babak: dorongan perlahan ke hadapan (peralihan sebat diurus oleh main.js)
        const ex = E.inCubic(seg(t, T.end - 0.8, 0.8));
        tf(hero, { s: 1 + ex * 0.04, o: 1 });
      },
    };
  },
};
