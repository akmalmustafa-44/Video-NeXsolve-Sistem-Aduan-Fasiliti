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
