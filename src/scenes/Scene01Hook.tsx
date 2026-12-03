import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ShieldCheck, Zap, Layers } from "lucide-react";
import { ASSETS, RESOLVEX_LOGO_VIEWBOX, THEME, VIDEO_DURATION_SEC } from "../data/assets";
import { useSceneDuration } from "../components/SceneDuration";
import { GlassCard } from "../components/GlassCard";
import { KineticTitle } from "../components/KineticTitle";

export const Scene01Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneDuration();

  const videoScale = interpolate(frame, [0, durationInFrames], [1.08, 1.0]);
  // Klip dron lebih pendek daripada adegan: perlahankan supaya ia memenuhi seluruh adegan.
  const droneRate = Math.min(1, (VIDEO_DURATION_SEC.drone - 0.3) / (durationInFrames / fps));
  const logoPop = spring({
    frame: frame - 18,
    fps,
    config: { damping: 12, stiffness: 100 },
  });

  const pillars = [
    { icon: Zap, label: "Tindak Balas Pantas", sub: "Penjejakan SLA Masa Nyata", color: THEME.cyan },
    { icon: ShieldCheck, label: "Hak & Keselamatan Pengguna", sub: "Kitaran Tertutup & PDPA", color: THEME.emerald },
    { icon: Layers, label: "100% Digital & Berpusat", sub: "Tadbir Urus Telus & Excel", color: THEME.amber },
  ];

  return (
    <AbsoluteFill style={{ background: THEME.bgDark, fontFamily: THEME.fontFamily }}>
      <AbsoluteFill style={{ transform: `scale(${videoScale})` }}>
        <OffthreadVideo
          src={ASSETS.videoDrone}
          playbackRate={droneRate}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background:
            "linear-gradient(120deg, rgba(5,14,30,0.92) 0%, rgba(5,14,30,0.74) 55%, rgba(11,29,58,0.85) 100%)",
        }}
      />

      <AbsoluteFill
        style={{
          padding: "115px 90px 130px 90px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 28,
            opacity: logoPop,
            transform: `translateY(${interpolate(logoPop, [0, 1], [-24, 0])}px)`,
          }}
        >
          <div
            style={{
              padding: "14px 26px",
              borderRadius: 20,
              background: "rgba(255,255,255,0.95)",
              boxShadow: `0 16px 40px rgba(0,0,0,0.45), 0 0 30px ${THEME.cyan}40`,
              display: "flex",
              alignItems: "center",
              gap: 18,
            }}
          >
            <Img
              src={ASSETS.logoNexsolve}
              style={{ height: 64, width: "auto", objectFit: "contain" }}
            />
          </div>

          <div style={{ width: 2, height: 54, background: "rgba(255,255,255,0.28)" }} />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "10px 22px",
              borderRadius: 20,
              background: "rgba(15, 29, 58, 0.75)",
              border: "1px solid rgba(255,255,255,0.2)",
            }}
          >
            <Img
              src={ASSETS.logoResolveX}
              style={{
                height: 56,
                width: "auto",
                objectFit: "contain",
                objectViewBox: RESOLVEX_LOGO_VIEWBOX,
                borderRadius: 10,
              }}
            />
            <div>
              <div style={{ color: THEME.cyan, fontSize: 14, fontWeight: 800, letterSpacing: "0.1em" }}>
                KIK RESOLVEX
              </div>
              <div style={{ color: "#FFFFFF", fontSize: 20, fontWeight: 700 }}>
                Menara SSM Perak
              </div>
            </div>
          </div>
        </div>

        <KineticTitle
          kicker="SISTEM ADUAN & PENGURUSAN TIKET FASILITI DIGITAL"
          title="Lindungi Keselamatan & Hak Pengguna Dengan NeXsolve"
          subtitle="Menamatkan kelewatan pembaikan fasiliti melalui pemantauan masa nyata, penjejak SLA visual dan aliran kerja digital dari A hingga Z."
          delay={28}
        />

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 26 }}>
          {pillars.map((p, idx) => {
            const Icon = p.icon;
            return (
              <GlassCard
                key={p.label}
                delay={65 + idx * 14}
                accentColor={`${p.color}80`}
                style={{ padding: "22px 26px", display: "flex", alignItems: "center", gap: 18 }}
              >
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 16,
                    background: `${p.color}22`,
                    border: `1.5px solid ${p.color}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon color={p.color} size={28} />
                </div>
                <div>
                  <div style={{ color: "#FFFFFF", fontSize: 22, fontWeight: 800 }}>{p.label}</div>
                  <div style={{ color: THEME.textSecondary, fontSize: 16, marginTop: 3 }}>
                    {p.sub}
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
