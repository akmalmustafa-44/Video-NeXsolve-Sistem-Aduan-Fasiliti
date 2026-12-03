// Babak sementara untuk babak yang belum dibina (2, 4, 7, 8) supaya garis masa penuh boleh dirender.
import { el, tf, E, seg, maskText, reveal } from '../lib.js';

export default {
  theme: 'dark',
  build({ root, data, index }) {
    root.classList.add('bg-navy');
    el('div', 'full grid-dark', root);
    const box = el('div', 'abs', root);
    Object.assign(box.style, { left: '120px', top: '400px' });
    const eyebrow = el('div', 'mono', box);
    Object.assign(eyebrow.style, { color: 'var(--cyan)', fontSize: '24px', letterSpacing: '.12em', marginBottom: '18px' });
    eyebrow.textContent = `BABAK ${String(index + 1).padStart(2, '0')} · BELUM DIBINA`;
    const h = el('div', '', box);
    Object.assign(h.style, { fontSize: '64px', fontWeight: 800 });
    const inner = maskText(h, data.title);
    return {
      render(t) {
        reveal(inner, t, 0.2);
        tf(eyebrow, { o: E.outCubic(seg(t, 0, 0.5)) });
      },
    };
  },
};
