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
import { Globe, Award } from "lucide-react";
import { ASSETS, RESOLVEX_LOGO_VIEWBOX, THEME, VIDEO_DURATION_SEC } from "../data/assets";
import { useSceneDuration } from "../components/SceneDuration";
import { GlassCard } from "../components/GlassCard";

export const Scene08ImpactOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneDuration();

  const heroPop = spring({
    frame: frame - 14,
    fps,
    config: { damping: 14, stiffness: 90 },
  });

  const urlPop = spring({
    frame: frame - 65,
    fps,
    config: { damping: 12, stiffness: 100 },
  });

  // Mulakan klip cerita supaya ia tamat tepat sebelum penghujung video sumber (logo ResolveX).
  const storyFrames = Math.floor(VIDEO_DURATION_SEC.story * fps);
  const outroStartFrom = Math.max(0, Math.min(112 * fps, storyFrames - durationInFrames - 10));

  const endFade = interpolate(
    frame,
    [durationInFrames - 25, durationInFrames],
    [1, 0.92],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        background: THEME.bgDark,
        fontFamily: THEME.fontFamily,
        opacity: endFade,
      }}
    >
      <AbsoluteFill>
        <OffthreadVideo
          src={ASSETS.videoStory}
          startFrom={outroStartFrom}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.34 }}
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at center, rgba(11,29,58,0.65) 0%, rgba(5,14,30,0.95) 80%)",
        }}
      />

      <AbsoluteFill
        style={{
          padding: "110px 90px 140px 90px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 34,
          textAlign: "center",
        }}
      >
        <div style={{ display: "flex", gap: 20 }}>
          {["1 PLATFORM DIGITAL", "1 REKOD BERPUSAT", "1 PUSAT KAWALAN"].map((txt, idx) => {
            const p = spring({
              frame: frame - (10 + idx * 10),
              fps,
              config: { damping: 14, stiffness: 120 },
            });
            return (
              <div
                key={txt}
                style={{
                  padding: "12px 26px",
                  borderRadius: 999,
                  background: "rgba(0, 212, 255, 0.16)",
                  border: `1.5px solid ${THEME.cyan}`,
                  color: THEME.cyan,
                  fontSize: 18,
                  fontWeight: 800,
                  letterSpacing: "0.08em",
                  opacity: p,
                  transform: `translateY(${interpolate(p, [0, 1], [20, 0])}px)`,
                }}
              >
                {txt}
              </div>
            );
          })}
        </div>

        <GlassCard
          accentColor={`${THEME.cyan}AA`}
          style={{
            padding: "40px 68px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 24,
            transform: `scale(${interpolate(heroPop, [0, 1], [0.88, 1])})`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
            <div
              style={{
                padding: "18px 34px",
                borderRadius: 22,
                background: "#FFFFFF",
                boxShadow: `0 0 36px ${THEME.cyan}55`,
              }}
            >
              <Img
                src={ASSETS.logoNexsolve}
                style={{ height: 96, width: "auto", objectFit: "contain" }}
              />
            </div>

            <div style={{ width: 2, height: 80, background: "rgba(255,255,255,0.28)" }} />

            <Img
              src={ASSETS.logoResolveX}
              style={{
                height: 108,
                width: "auto",
                objectFit: "contain",
                objectViewBox: RESOLVEX_LOGO_VIEWBOX,
                borderRadius: 16,
              }}
            />
          </div>

          <div
            style={{
              fontSize: 42,
              fontWeight: 800,
              color: "#FFFFFF",
              letterSpacing: "-0.01em",
            }}
          >
            Daripada Satu Sistem, Lahir Satu Impak Yang Lebih Besar
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              color: THEME.textSecondary,
              fontSize: 22,
              fontWeight: 600,
            }}
          >
            <Award size={24} color={THEME.amber} />
            Kumpulan Inovatif & Kreatif ResolveX • Menara SSM Perak
          </div>
        </GlassCard>

        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 16,
            padding: "18px 42px",
            borderRadius: 999,
            background: `linear-gradient(90deg, ${THEME.royal}, ${THEME.cyan})`,
            color: "#050E1E",
            fontSize: 32,
            fontWeight: 900,
            letterSpacing: "0.03em",
            boxShadow: `0 18px 45px ${THEME.cyan}55`,
            opacity: urlPop,
            transform: `scale(${interpolate(urlPop, [0, 1], [0.85, 1])})`,
          }}
        >
          <Globe size={34} />
          www.nexsolve.my
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
