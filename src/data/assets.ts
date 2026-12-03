import { staticFile } from "remotion";

export const ASSETS = {
  // Videos
  videoDrone: staticFile("assets/Video_3.mp4"),
  videoStory: staticFile("assets/Video_1.mp4"),
  videoTutorial: staticFile("assets/Video_2.mp4"),

  // Brand & Building
  logoNexsolve: staticFile("assets/Logo Nexsolve (Transparent).png"),
  logoResolveX: staticFile("assets/LOGO RESOLVE X (TEAM).PNG"),
  buildingPng: staticFile("assets/Bangunan SSM Perak.PNG"),
  buildingJpeg: staticFile("assets/Bangunan SSM Perak 1.jpeg"),

  // User Flow
  loadingSystem: staticFile("assets/Loading System Aduan.png"),
  homepageForm: staticFile("assets/Homepage Borang Aduan System NeXsolve.png"),
  step1Agency: staticFile("assets/1. Nama Agensi.png"),
  step2Location: staticFile("assets/2. Lokasi Kerosakan.png"),
  step3Category: staticFile("assets/3. Kategori Kerosakan.png"),
  step4Summary: staticFile("assets/4. Ringkasan Isu.png"),
  step5Phone: staticFile("assets/4. Nombor Telefon Pengadu.png"),
  step6Email: staticFile("assets/6. Alamat emel Pengadu.png"),
  pdpaNotice: staticFile("assets/PDPA ACT 2010 Shinjuru.png"),

  // Admin & SLA
  loginScreen: staticFile("assets/Login User ID.png"),
  adminDashboard: staticFile("assets/Admin Dashboard NeXsolve.png"),
  progressFlow: staticFile("assets/Progress Flow Status Aduan.png"),
  assignTech: staticFile("assets/Agih Tugasan ke Juruteknik.png"),
  assignSla: staticFile("assets/Agih Tugasan ke Juruteknik (Identify SLA).png"),
  fmProof: staticFile("assets/Bukti Pembaikan Facilities Management.png"),
  closeApproval: staticFile("assets/Kelulusan Penutupan Kes.png"),

  // CSI, PDF & Excel
  csiReport: staticFile("assets/Laporan Analisis Indeks Kepuasan Pelanggan (CSI).png"),
  printForm: staticFile("assets/Cetak Borang Aduan.png"),
  excelTab1: staticFile("assets/Excel File 1st Tab.png"),
  excelTab2: staticFile("assets/Excel File 2nd Tab Rekod Senarai Aduan Kerosakan Penuh.png"),
} as const;

// Kebanyakan tangkapan skrin ialah elemen kecil di penjuru kiri atas kanvas putih yang besar.
// Nilai inset ini (atas kanan bawah kiri) memotong paparan kepada kandungan sebenar sahaja.
export const ASSET_CROP: Partial<Record<keyof typeof ASSETS, string>> = {
  step1Agency: "inset(0.0% 51.7% 42.9% 0.2%)",
  step2Location: "inset(0.0% 51.3% 86.9% 0.1%)",
  step3Category: "inset(0.0% 52.1% 55.3% 0.0%)",
  step4Summary: "inset(0.0% 52.2% 78.8% 0.0%)",
  step5Phone: "inset(0.0% 51.7% 85.6% 0.3%)",
  step6Email: "inset(0.0% 51.7% 85.1% 0.2%)",
  pdpaNotice: "inset(0.0% 52.5% 80.5% 0.0%)",
  progressFlow: "inset(0.0% 37.6% 0.0% 0.0%)",
  assignTech: "inset(0.0% 59.9% 49.9% 0.0%)",
  assignSla: "inset(0.0% 58.7% 44.0% 0.0%)",
  fmProof: "inset(0.0% 60.3% 46.6% 0.0%)",
  closeApproval: "inset(0.0% 58.7% 48.5% 0.0%)",
  csiReport: "inset(0.0% 27.7% 10.4% 0.0%)",
  printForm: "inset(0.0% 49.4% 1.4% 0.0%)",
  excelTab1: "inset(0.0% 21.4% 0.0% 0.0%)",
};

/** Gaya CSS untuk memaparkan hanya kandungan tangkapan skrin (tanpa ruang putih kosong). */
export const cropTo = (key: keyof typeof ASSETS): { objectViewBox?: string } =>
  ASSET_CROP[key] ? { objectViewBox: ASSET_CROP[key] } : {};

// Tempoh sebenar klip video daripada Google Drive (saat), digunakan supaya
// adegan tidak meminta bingkai melepasi penghujung klip.
export const VIDEO_DURATION_SEC = {
  drone: 21.7, // Video_3.mp4
  story: 126.77, // Video_1.mp4
  tutorial: 120.0, // Video_2.mp4
} as const;

// Fail logo ResolveX mempunyai ruang lutsinar yang besar; potong paparan ke kawasan logo sahaja.
export const RESOLVEX_LOGO_VIEWBOX = "inset(20% 28% 27% 28%)";

export const THEME = {
  bgDark: "#050E1E",
  bgMid: "#0B1D3A",
  cyan: "#00D4FF",
  royal: "#2563EB",
  emerald: "#10B981",
  amber: "#F59E0B",
  rose: "#F43F5E",
  textPrimary: "#F8FAFC",
  textSecondary: "#94A3B8",
  glassBg: "rgba(15, 29, 58, 0.72)",
  glassBorder: "rgba(148, 163, 184, 0.24)",
  fontFamily:
    "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
} as const;
