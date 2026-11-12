/* NeXsolve — Tatacara Penggunaan (120 s, 128 BPM, 256 beats).
 * Single source of truth for timing. Loaded by index.html (browser global
 * `PLAN`) and by tools/export_cues.mjs (Node) so picture and sound share
 * the exact same beat grid. Pure data + pure functions: no clocks, no RNG. */
(function (root) {
  const BPM = 128;
  const B = 60 / BPM; // 0.46875 s
  const T = (beat) => +(beat * B).toFixed(6);
  const DURATION = 120;

  const SCENES = [
    { id: 1, name: "Hook, Masalah & Pengenalan", b0: 0, b1: 32 },
    { id: 2, name: "Langkah 1 — Pengadu Hantar Aduan", b0: 32, b1: 104 },
    { id: 3, name: "Langkah 2 — Admin, SLA & Pembaikan FM", b0: 104, b1: 176 },
    { id: 4, name: "Langkah 3 — CSI, PDF & Audit Excel", b0: 176, b1: 224 },
    { id: 5, name: "Impak, ESG/SDG & Outro", b0: 224, b1: 256 },
  ];

  // Lower-third captions. `t0`/`t1` in seconds. Text kept verbatim (BM).
  const CAPTIONS = [
    { t0: T(22), t1: T(32), chip: "MULA", text: "Layari <b>www.nexsolve.my</b> atau imbas kod QR di lokasi fasiliti." },
    { t0: T(32), t1: T(44), chip: "LANGKAH 1.1", text: "1. Pilih Agensi Anda (SSM, MyIPO, JPPH, JANM, Jabatan Mufti, Koperasi SSM atau Orang Awam)." },
    { t0: T(44), t1: T(56), chip: "LANGKAH 1.2", text: "2. Nyatakan Lokasi &amp; Aras Kerosakan dengan tepat (Contoh: Tandas Lelaki Tingkat 9)." },
    { t0: T(56), t1: T(68), chip: "LANGKAH 1.3", text: "3. Pilih Kategori Fasiliti (Paip, Elektrik, Penyaman Udara, Struktur atau Lain-lain)." },
    { t0: T(68), t1: T(80), chip: "LANGKAH 1.4", text: "4. Terangkan perincian kerosakan dan muat naik gambar bukti terus dari kamera telefon." },
    { t0: T(80), t1: T(92), chip: "LANGKAH 1.5", text: "5 &amp; 6. Masukkan nombor telefon dan emel untuk menerima tiket digital &amp; status pembaikan masa nyata." },
    { t0: T(92), t1: T(101) + 0.5, chip: "LANGKAH 1.6", text: "7. Data peribadi pengadu dilindungi sepenuhnya di bawah Akta Perlindungan Data Peribadi (PDPA 2010)." },
    { t0: 49.7, t1: T(116), chip: "LANGKAH 2.1", text: "Pegawai Fasiliti log masuk ke Pusat Kawalan Pentadbir NeXsolve." },
    { t0: T(116), t1: T(128), chip: "LANGKAH 2.2", text: "Pantauan prestasi SLA secara langsung bagi kesemua 7 kluster agensi di Menara SSM Perak." },
    { t0: T(128), t1: T(140), chip: "LANGKAH 2.3", text: "Setiap aduan dijejak melalui 5 peringkat aliran kerja yang telus." },
    { t0: T(140), t1: T(154), chip: "LANGKAH 2.4", text: "Pegawai mengagihkan tugasan kepada Juruteknik (<b>Faiz Afnan</b>) dan menetapkan had masa SLA." },
    { t0: T(154), t1: T(166), chip: "LANGKAH 2.5", text: "Pasukan FM melaksanakan kerja pembaikan di tapak dan memuat naik gambar bukti siap kerja." },
    { t0: T(166), t1: T(176), chip: "LANGKAH 2.6", text: "Eksekutif Fasiliti (<b>Munir Effendy</b>) meluluskan penutupan kes &amp; sistem menghantar emel makluman automatik kepada pengadu." },
    { t0: T(176), t1: T(192), chip: "LANGKAH 3.1", text: "Pengadu mengesahkan pembaikan melalui pautan emel dengan penarafan 1–5 bintang." },
    { t0: T(192), t1: T(202), chip: "LANGKAH 3.2", text: "Borang aduan dan laporan siasatan rasmi (<span class=\"mono\">#2026-001</span>) dijana dalam format PDF secara automatik." },
    { t0: T(202), t1: T(214), chip: "LANGKAH 3.3", text: "Analitik papan pemuka Excel dikemas kini masa nyata: <b>224 kes</b> direkodkan (<b>221 Selesai</b>)." },
    { t0: T(214), t1: T(224), chip: "LANGKAH 3.4", text: "Rekod penuh (<span class=\"mono\">#A239 – #A201</span>) disimpan sebagai jejak audit (Audit Trail) 100% telus." },
  ];

  const PILLS = [
    { t0: T(32), t1: T(101) + 0.5, num: "01", text: "PENGADU HANTAR ADUAN (24/7)" },
    { t0: 49.6, t1: T(176), num: "02", text: "KAWALAN ADMIN, PENETAPAN SLA &amp; PEMBAIKAN FM" },
    { t0: T(176) + 0.4, t1: T(224), num: "03", text: "PENILAIAN PELANGGAN (CSI) &amp; PELAPORAN AUTOMATIK" },
  ];

  // Typing runs: one keystroke per character, evenly spaced.
  const TYPING = {
    lokasi:    { t: 21.9, d: 1.6, n: 21 }, // "Aras 9, Tandas Lelaki" (from screenshot)
    ringkasan: { t: 33.3, d: 1.5, n: 21 }, // "Paip Singki Tersumbat"
    telefon:   { t: 38.9, d: 1.1, n: 10 }, // "0123456789"
    emel:      { t: 40.5, d: 1.4, n: 17 }, // "pengadu@gmail.com"
    username:  { t: 50.5, d: 1.0, n: 10, text: "munir_exec" },
    password:  { t: 51.75, d: 0.6, n: 8, text: "••••••••" },
    ulasan:    { t: 73.35, d: 1.9, n: 41, text: "Kerja-kerja pembaikan telah diselesaikan." },
  };

  // Cursor clicks (screen space, px) — also drive the click SFX.
  const CLICKS = {
    hantar:   { t: T(101), x: 470, y: 716 },
    user:     { t: 50.3, x: 962, y: 516 },
    pass:     { t: 51.55, x: 962, y: 575 },
    login:    { t: 52.55, x: 962, y: 651 },
    high:     { t: 69.2, x: 1279, y: 560 },
    simpan:   { t: 70.6, x: 859, y: 609 },
    hantarFM: { t: 76.5, x: 964, y: 672 },
    tutup:    { t: 80.85, x: 1120, y: 661 },
    sheet2:   { t: 99.85, x: 0, y: 0 }, // x/y filled in by index.html geometry
  };

  // Audio cue sheet (seconds). Types are rendered by tools/synth_score.py.
  const cues = [];
  const cue = (t, type, extra) => cues.push(Object.assign({ t: +t.toFixed(4), type }, extra || {}));
  cue(0.0, "boom");
  cue(T(2), "pop"); cue(T(2.5), "pop");
  cue(T(5), "swish"); cue(T(7), "swish"); cue(T(9), "pop");
  cue(T(12), "flood");
  cue(T(13), "pop"); cue(T(15.5), "pop"); cue(T(18), "pop");
  cue(T(22), "flood");
  cue(T(26.9), "swish"); cue(T(25.6), "pop");
  [32, 44, 56, 68, 80, 92].forEach((b) => { cue(T(b) + 0.15, "spring"); cue(T(b + 12) - 0.55, "swish"); });
  cue(T(86), "spring");
  cue(T(96), "chime", { note: 4 }); // PDPA shield
  Object.values(TYPING).forEach((r) => { for (let i = 0; i < r.n; i++) cue(r.t + (i * r.d) / r.n, "key", { i }); });
  Object.values(CLICKS).forEach((c) => cue(c.t, "click"));
  cue(T(100), "riser", { len: T(104) - T(100) });
  cue(T(101) + 0.02, "flood");
  cue(T(104), "drop");
  cue(T(104) + 0.45, "flood");
  cue(53.1, "unlock");
  [55.0, 55.85, 56.7, 57.55, 58.4, 58.85, 59.3].forEach((t) => cue(t, "tick"));
  cue(T(128) + 0.05, "spring");
  [60.75, 61.55, 62.35, 63.15, 63.95].forEach((t, i) => cue(t, "chime", { note: i }));
  cue(T(140) + 0.2, "spring"); cue(T(140) + 0.45, "spring");
  cue(68.0, "pop"); cue(68.4, "pop"); cue(68.8, "pop");
  cue(T(154) + 0.2, "spring");
  cue(75.4, "chime", { note: 5 });
  cue(78.3, "pop");
  cue(T(169.5), "spring");
  cue(81.25, "swish"); cue(81.9, "chime", { note: 6 });
  cue(T(176), "flood");
  cue(T(176) + 0.45, "spring");
  for (let i = 0; i < 5; i++) cue(84.3 + i * 0.28, "chime", { note: i + 2 });
  cue(T(192), "swish"); cue(T(192) + 0.6, "print", { len: 1.6 });
  cue(T(202), "swish"); cue(T(202) + 0.9, "pop"); cue(T(202) + 1.3, "pop");
  cue(T(214), "swish"); cue(102.5, "chime", { note: 7 });
  cue(T(224), "flood");
  cue(105.7, "hit"); cue(107.0, "hit"); cue(108.3, "hit");
  cue(110.6, "pop");
  cue(T(240), "swell");
  cue(T(242), "chime", { note: 7 });

  const PLAN = { BPM, B, T, DURATION, SCENES, CAPTIONS, PILLS, TYPING, CLICKS, cues };
  if (typeof module !== "undefined" && module.exports) module.exports = PLAN;
  root.PLAN = PLAN;
})(typeof window !== "undefined" ? window : globalThis);
