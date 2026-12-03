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
import { AlertTriangle, Building2, ShoppingBag, Droplets, FerrisWheel } from "lucide-react";
import { ASSETS, THEME } from "../data/assets";
import { useSceneDuration } from "../components/SceneDuration";
import { BackgroundGrid } from "../components/BackgroundGrid";
import { GlassCard } from "../components/GlassCard";
import { KineticTitle } from "../components/KineticTitle";

export const Scene02ProblemSectors: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneDuration();

  const switchFrame = Math.floor(durationInFrames * 0.42);
  const phase2Prog = spring({
    frame: frame - switchFrame,
    fps,
    config: { damping: 14, stiffness: 95 },
  });

  const phase1Opacity = interpolate(phase2Prog, [0, 0.7], [1, 0], {
    extrapolateRight: "clamp",
  });
  const phase1X = interpolate(phase2Prog, [0, 1], [0, -140]);

  const painPoints = [
    "Aduan berselerak (telefon, borang kertas & WhatsApp)",
    "Status pembaikan sukar dijejaki & fail mudah tercicir",
    "Kelewatan tindakan mengancam keselamatan pengunjung",
    "Tiada bukti kerja & tiada data analisis prestasi SLA",
  ];

  const sectors = [
    {
      icon: ShoppingBag,
      title: "Pusat Beli-Belah",
      tag: "PREMIS KOMERSIAL",
      desc: "Memantau penyelenggaraan tandas, eskalator & fasiliti pengunjung dengan pantas.",
      color: THEME.cyan,
    },
    {
      icon: Droplets,
      title: "Pasar Basah Awam",
      tag: "KESELAMATAN AWAM",
      desc: "Menangani isu lantai licin & saliran tersumbat segera bagi mengelakkan kemalangan tergelincir.",
      color: THEME.emerald,
    },
    {
      icon: FerrisWheel,
      title: "Taman Tema & Rekreasi",
      tag: "KEMUDAHAN RIADAH",
      desc: "Membaik pulih kemudahan rekreasi yang rosak sebelum menjejaskan keselamatan keluarga.",
      color: THEME.amber,
    },
  ];

  return (
    <AbsoluteFill style={{ fontFamily: THEME.fontFamily }}>
      <BackgroundGrid accent={frame < switchFrame ? THEME.rose : THEME.cyan} />

      <AbsoluteFill
        style={{
          padding: "110px 85px 130px 85px",
          opacity: phase1Opacity,
          transform: `translateX(${phase1X}px)`,
          display: "grid",
          gridTemplateColumns: "1.05fr 1fr",
          gap: 50,
          alignItems: "center",
        }}
      >
        <div>
          <KineticTitle
            kicker="CABARAN PENGURUSAN MANUAL"
            title="Kenapa Aduan Fasiliti Sering Lewat & Tercicir?"
            accentColor={THEME.rose}
            delay={4}
          />

          <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 18 }}>
            {painPoints.map((pt, i) => (
              <GlassCard
                key={pt}
                delay={26 + i * 14}
                accentColor={`${THEME.rose}77`}
                style={{
                  padding: "18px 24px",
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                }}
              >
                <AlertTriangle color={THEME.rose} size={26} style={{ flexShrink: 0 }} />
                <span style={{ color: "#F1F5F9", fontSize: 22, fontWeight: 600 }}>{pt}</span>
              </GlassCard>
            ))}
          </div>
        </div>

        <GlassCard
          delay={16}
          accentColor={`${THEME.rose}99`}
          style={{ height: 610, position: "relative" }}
        >
          <OffthreadVideo
            src={ASSETS.videoStory}
            startFrom={27 * 30}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <div
            style={{
              position: "absolute",
              top: 22,
              left: 22,
              padding: "10px 20px",
              borderRadius: 12,
              background: "rgba(244, 63, 94, 0.92)",
              color: "#FFFFFF",
              fontWeight: 800,
              fontSize: 18,
              letterSpacing: "0.08em",
            }}
          >
            REALITI CARA LAMA (MANUAL)
          </div>
        </GlassCard>
      </AbsoluteFill>

      {frame >= switchFrame - 5 && (
        <AbsoluteFill
          style={{
            padding: "108px 85px 135px 85px",
            opacity: phase2Prog,
            transform: `translateY(${interpolate(phase2Prog, [0, 1], [60, 0])}px)`,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 30 }}>
            <KineticTitle
              kicker="MUDAH BERADAPTASI • FLEKSIBEL"
              title="Satu Platform Untuk Pelbagai Persekitaran Tumpuan Ramai"
              subtitle="Dibuktikan di Menara SSM Perak dan sedia diskalakan ke mana-mana premis awam & komersial."
              delay={switchFrame + 4}
            />
            <GlassCard
              delay={switchFrame + 14}
              accentColor={`${THEME.cyan}88`}
              style={{ width: 290, height: 170, flexShrink: 0, position: "relative" }}
            >
              <Img
                src={ASSETS.buildingJpeg}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: "8px 14px",
                  background: "rgba(5,14,30,0.82)",
                  color: "#FFFFFF",
                  fontSize: 14,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <Building2 size={16} color={THEME.cyan} />
                Projek Perintis: Menara SSM Perak
              </div>
            </GlassCard>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 30 }}>
            {sectors.map((sec, idx) => {
              const Icon = sec.icon;
              const floatOffset = Math.sin((frame + idx * 20) / 26) * 6;
              return (
                <GlassCard
                  key={sec.title}
                  delay={switchFrame + 22 + idx * 14}
                  accentColor={`${sec.color}99`}
                  style={{
                    padding: "32px 30px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 16,
                    transform: `translateY(${floatOffset}px)`,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div
                      style={{
                        width: 68,
                        height: 68,
                        borderRadius: 20,
                        background: `${sec.color}22`,
                        border: `2px solid ${sec.color}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Icon size={34} color={sec.color} />
                    </div>
                    <span
                      style={{
                        padding: "6px 14px",
                        borderRadius: 999,
                        background: `${sec.color}22`,
                        color: sec.color,
                        fontSize: 13,
                        fontWeight: 800,
                        letterSpacing: "0.08em",
                      }}
                    >
                      {sec.tag}
                    </span>
                  </div>
                  <div style={{ color: "#FFFFFF", fontSize: 30, fontWeight: 800 }}>
                    {sec.title}
                  </div>
                  <div style={{ color: THEME.textSecondary, fontSize: 20, lineHeight: 1.5 }}>
                    {sec.desc}
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
