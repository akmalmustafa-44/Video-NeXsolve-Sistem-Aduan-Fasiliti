import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Star, TrendingUp } from "lucide-react";
import { ASSETS, THEME, cropTo } from "../data/assets";
import { BackgroundGrid } from "../components/BackgroundGrid";
import { GlassCard } from "../components/GlassCard";
import { KineticTitle } from "../components/KineticTitle";

export const Scene06CSIAnalytics: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const counterProg = spring({
    frame: frame - 24,
    fps,
    config: { damping: 16, stiffness: 55 },
  });

  const satisfactionPct = Math.round(interpolate(counterProg, [0, 1], [0, 100]));
  const avgScore = interpolate(counterProg, [0, 1], [0, 4.4]).toFixed(1);
  const totalRated = Math.round(interpolate(counterProg, [0, 1], [0, 220]));

  const breakdown = [
    { label: "5 Bintang", pct: 59.5, count: "131", color: THEME.emerald },
    { label: "4 Bintang", pct: 20.5, count: "45", color: THEME.cyan },
    { label: "3 Bintang", pct: 20.0, count: "44", color: THEME.amber },
  ];

  return (
    <AbsoluteFill style={{ fontFamily: THEME.fontFamily }}>
      <BackgroundGrid accent={THEME.amber} />

      <AbsoluteFill
        style={{
          padding: "102px 85px 135px 85px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 28,
        }}
      >
        <KineticTitle
          kicker="PENILAIAN 1–5 BINTANG AUTOMATIK"
          title="Indeks Kepuasan Pelanggan (CSI) Masa Nyata"
          accentColor={THEME.amber}
          delay={4}
        />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.05fr 1fr",
            gap: 40,
            alignItems: "center",
            flex: 1,
          }}
        >
          <GlassCard
            delay={14}
            accentColor={`${THEME.amber}99`}
            style={{
              padding: 20,
              background: "#FFFFFF",
              height: 560,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Img
              src={ASSETS.csiReport}
              style={{ ...cropTo("csiReport"), width: "100%", height: "100%", objectFit: "contain" }}
            />
          </GlassCard>

          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <GlassCard
              delay={18}
              accentColor={`${THEME.amber}88`}
              style={{ padding: "24px 28px", display: "flex", flexDirection: "column", gap: 14 }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                {[0, 1, 2, 3, 4].map((idx) => {
                  const s = spring({
                    frame: frame - (26 + idx * 8),
                    fps,
                    config: { damping: 10, stiffness: 140 },
                  });
                  return (
                    <div
                      key={idx}
                      style={{
                        transform: `scale(${s})`,
                        opacity: s,
                      }}
                    >
                      <Star
                        size={46}
                        color={THEME.amber}
                        fill={THEME.amber}
                        style={{ filter: "drop-shadow(0 0 12px rgba(245,158,11,0.7))" }}
                      />
                    </div>
                  );
                })}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginTop: 6 }}>
                <div>
                  <div style={{ color: THEME.emerald, fontSize: 64, fontWeight: 900, lineHeight: 1 }}>
                    {satisfactionPct}%
                  </div>
                  <div style={{ color: "#E2E8F0", fontSize: 18, fontWeight: 700, marginTop: 6 }}>
                    Tahap Kepuasan Positif
                  </div>
                </div>

                <div>
                  <div style={{ color: THEME.amber, fontSize: 64, fontWeight: 900, lineHeight: 1 }}>
                    {avgScore}
                    <span style={{ fontSize: 30, color: THEME.textSecondary }}> / 5.0</span>
                  </div>
                  <div style={{ color: "#E2E8F0", fontSize: 18, fontWeight: 700, marginTop: 6 }}>
                    Daripada {totalRated} Aduan Dinilai
                  </div>
                </div>
              </div>
            </GlassCard>

            <GlassCard
              delay={38}
              style={{ padding: "24px 28px", display: "flex", flexDirection: "column", gap: 16 }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  color: THEME.cyan,
                  fontSize: 16,
                  fontWeight: 800,
                }}
              >
                <TrendingUp size={20} /> PECAHAN SKOR BINTANG (KES SELESAI)
              </div>

              {breakdown.map((b, idx) => {
                const barProg = spring({
                  frame: frame - (48 + idx * 12),
                  fps,
                  config: { damping: 15, stiffness: 80 },
                });
                const w = interpolate(barProg, [0, 1], [0, b.pct]);
                return (
                  <div key={b.label} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        color: "#F8FAFC",
                        fontSize: 17,
                        fontWeight: 700,
                      }}
                    >
                      <span>{b.label}</span>
                      <span style={{ color: b.color }}>
                        {b.count} aduan ({b.pct}%)
                      </span>
                    </div>
                    <div
                      style={{
                        height: 14,
                        borderRadius: 999,
                        background: "rgba(255,255,255,0.1)",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: `${w}%`,
                          borderRadius: 999,
                          background: b.color,
                          boxShadow: `0 0 12px ${b.color}`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </GlassCard>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
