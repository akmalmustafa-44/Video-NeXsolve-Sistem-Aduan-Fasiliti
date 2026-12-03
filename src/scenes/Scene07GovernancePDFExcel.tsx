import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FileCheck2, FileSpreadsheet, Download, CheckCircle2 } from "lucide-react";
import { ASSETS, THEME, cropTo } from "../data/assets";
import { useSceneDuration } from "../components/SceneDuration";
import { BackgroundGrid } from "../components/BackgroundGrid";
import { GlassCard } from "../components/GlassCard";
import { KineticTitle } from "../components/KineticTitle";

export const Scene07GovernancePDFExcel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneDuration();

  const flipPoint = Math.floor(durationInFrames * 0.46);
  const excelProg = spring({
    frame: frame - flipPoint,
    fps,
    config: { damping: 14, stiffness: 90 },
  });

  const scanY = interpolate(frame % 90, [0, 90], [0, 520]);

  return (
    <AbsoluteFill style={{ fontFamily: THEME.fontFamily }}>
      <BackgroundGrid accent={frame < flipPoint ? THEME.cyan : THEME.emerald} />

      <AbsoluteFill
        style={{
          padding: "100px 85px 135px 85px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 24,
        }}
      >
        <KineticTitle
          kicker="TADBIR URUS & PELAPORAN DATA"
          title={
            frame < flipPoint
              ? "Borang Aduan Rasmi Auto-Jana & Sedia Dicetak"
              : "Eksport Data Analitik Excel Dengan Satu Klik"
          }
          accentColor={frame < flipPoint ? THEME.cyan : THEME.emerald}
          delay={4}
        />

        {frame < flipPoint ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.1fr 0.9fr",
              gap: 44,
              alignItems: "center",
              flex: 1,
            }}
          >
            <GlassCard
              delay={12}
              accentColor={`${THEME.cyan}99`}
              style={{
                padding: 18,
                background: "#FFFFFF",
                height: 560,
                position: "relative",
                display: "flex",
                justifyContent: "center",
              }}
            >
              <Img
                src={ASSETS.printForm}
                style={{ ...cropTo("printForm"), maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
              />
              <div
                style={{
                  position: "absolute",
                  top: scanY,
                  left: 0,
                  right: 0,
                  height: 4,
                  background: `linear-gradient(90deg, transparent, ${THEME.cyan}, transparent)`,
                  boxShadow: `0 0 18px ${THEME.cyan}`,
                }}
              />
            </GlassCard>

            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              {[
                {
                  title: "Dijana Automatik (PDF / Cetak)",
                  desc: "Lengkap dengan nombor siri kes, butiran pengadu, kategori kerosakan dan tahap SLA.",
                },
                {
                  title: "Ruangan Semakan Fizikal & Tandatangan",
                  desc: "Ruang pengesahan rasmi Pengadu, Juruteknik Pengesah & Executive Fasiliti SSM Perak.",
                },
                {
                  title: "Jejak Audit 100% Telus",
                  desc: "Setiap rekod mempunyai tarikh & masa tepat bagi mematuhi piawaian tadbir urus sektor awam.",
                },
              ].map((item, idx) => (
                <GlassCard
                  key={item.title}
                  delay={20 + idx * 14}
                  accentColor={`${THEME.cyan}66`}
                  style={{ padding: "22px 26px", display: "flex", gap: 16, alignItems: "flex-start" }}
                >
                  <FileCheck2 size={28} color={THEME.cyan} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <div style={{ color: "#FFFFFF", fontSize: 22, fontWeight: 800 }}>
                      {item.title}
                    </div>
                    <div style={{ color: THEME.textSecondary, fontSize: 18, marginTop: 4, lineHeight: 1.45 }}>
                      {item.desc}
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 32,
              flex: 1,
              alignItems: "center",
              opacity: excelProg,
              transform: `scale(${interpolate(excelProg, [0, 1], [0.94, 1])})`,
            }}
          >
            <GlassCard
              accentColor={`${THEME.emerald}99`}
              style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14, height: 550 }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: THEME.emerald, fontSize: 17, fontWeight: 800, display: "flex", alignItems: "center", gap: 8 }}>
                  <FileSpreadsheet size={22} /> TAB 1: DASHBOARD ANALISIS & TREND
                </span>
                <span style={{ padding: "5px 12px", borderRadius: 999, background: `${THEME.emerald}25`, color: THEME.emerald, fontSize: 14, fontWeight: 800 }}>
                  221 KES SELESAI
                </span>
              </div>
              <div style={{ flex: 1, background: "#FFFFFF", borderRadius: 14, overflow: "hidden", padding: 8 }}>
                <Img
                  src={ASSETS.excelTab1}
                  style={{ ...cropTo("excelTab1"), width: "100%", height: "100%", objectFit: "contain" }}
                />
              </div>
            </GlassCard>

            <GlassCard
              accentColor={`${THEME.cyan}99`}
              style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14, height: 550 }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: THEME.cyan, fontSize: 17, fontWeight: 800, display: "flex", alignItems: "center", gap: 8 }}>
                  <Download size={22} /> TAB 2: REKOD PENUH (224 KES)
                </span>
                <span style={{ padding: "5px 12px", borderRadius: 999, background: `${THEME.cyan}25`, color: THEME.cyan, fontSize: 14, fontWeight: 800, display: "flex", alignItems: "center", gap: 6 }}>
                  <CheckCircle2 size={15} /> 1-KLIK EKSPORT
                </span>
              </div>
              <div style={{ flex: 1, background: "#FFFFFF", borderRadius: 14, overflow: "hidden", padding: 8 }}>
                <Img
                  src={ASSETS.excelTab2}
                  style={{ width: "100%", height: "100%", objectFit: "contain" }}
                />
              </div>
            </GlassCard>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
