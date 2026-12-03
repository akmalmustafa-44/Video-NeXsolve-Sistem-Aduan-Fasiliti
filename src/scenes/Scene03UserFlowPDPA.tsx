import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { QrCode, ShieldCheck, Camera, CheckCircle2 } from "lucide-react";
import { ASSETS, THEME, cropTo } from "../data/assets";
import { useSceneDuration } from "../components/SceneDuration";
import { BackgroundGrid } from "../components/BackgroundGrid";
import { GlassCard } from "../components/GlassCard";
import { KineticTitle } from "../components/KineticTitle";
import { PhoneMockup } from "../components/PhoneMockup";

export const Scene03UserFlowPDPA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneDuration();

  const steps = [
    {
      num: "01",
      title: "Pilih 7 Kluster Agensi / Orang Awam",
      desc: "SSM, MyIPO, JPPH, JANM, Jabatan Mufti, Koperasi SSM & Orang Awam.",
      img: ASSETS.step1Agency,
      crop: cropTo("step1Agency"),
    },
    {
      num: "02",
      title: "Lokasi Tepat & Kategori Kerosakan",
      desc: "Elektrik, Paip & Saliran, Penyaman Udara, Struktur atau Lain-lain.",
      img: ASSETS.step3Category,
      crop: cropTo("step3Category"),
    },
    {
      num: "03",
      title: "Ringkasan Isu, Telefon, E-mel & Bukti Foto",
      desc: "Tangkap & muat naik gambar kerosakan terus dari telefon pintar.",
      img: ASSETS.step4Summary,
      crop: cropTo("step4Summary"),
    },
    {
      num: "04",
      title: "Perlindungan Data PDPA 2010",
      desc: "Maklumat peribadi diproses secara sulit di bawah dasar Shinjiru & Akta PDPA 2010.",
      img: ASSETS.pdpaNotice,
      crop: cropTo("pdpaNotice"),
    },
  ];

  const stepDuration = Math.floor(durationInFrames / steps.length);
  const activeIndex = Math.min(steps.length - 1, Math.floor(frame / stepDuration));
  const localStepFrame = frame - activeIndex * stepDuration;

  const cardSpring = spring({
    frame: localStepFrame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const phoneSrc = frame < 95 ? ASSETS.loadingSystem : ASSETS.homepageForm;

  return (
    <AbsoluteFill style={{ fontFamily: THEME.fontFamily }}>
      <BackgroundGrid accent={THEME.cyan} />

      <AbsoluteFill
        style={{
          padding: "102px 85px 135px 85px",
          display: "grid",
          gridTemplateColumns: "460px 1fr",
          gap: 64,
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
          <PhoneMockup
            src={phoneSrc}
            viewBox="inset(0% 33.1% 0% 33.2%)"
            delay={6}
            width={355}
            rotateYDeg={11}
          />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 20px",
              borderRadius: 999,
              background: "rgba(0, 212, 255, 0.16)",
              border: `1px solid ${THEME.cyan}`,
              color: THEME.cyan,
              fontSize: 16,
              fontWeight: 700,
            }}
          >
            <QrCode size={20} />
            Imbas QR • Akses Web 24/7
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          <KineticTitle
            kicker="ALIRAN PENGADU • A HINGGA Z"
            title="Hantar Aduan Digital Dalam Beberapa Saat"
            delay={4}
          />

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
            {steps.map((s, idx) => {
              const isActive = idx === activeIndex;
              const isDone = idx < activeIndex;
              return (
                <div
                  key={s.num}
                  style={{
                    padding: "12px 14px",
                    borderRadius: 14,
                    background: isActive
                      ? "rgba(0, 212, 255, 0.2)"
                      : "rgba(15, 29, 58, 0.65)",
                    border: isActive
                      ? `2px solid ${THEME.cyan}`
                      : isDone
                      ? `1px solid ${THEME.emerald}88`
                      : "1px solid rgba(255,255,255,0.12)",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  {isDone ? (
                    <CheckCircle2 size={20} color={THEME.emerald} />
                  ) : (
                    <span
                      style={{
                        fontSize: 15,
                        fontWeight: 800,
                        color: isActive ? THEME.cyan : THEME.textSecondary,
                      }}
                    >
                      {s.num}
                    </span>
                  )}
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: isActive ? "#FFFFFF" : THEME.textSecondary,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {idx === 0
                      ? "Agensi"
                      : idx === 1
                      ? "Kategori"
                      : idx === 2
                      ? "Bukti Foto"
                      : "PDPA 2010"}
                  </span>
                </div>
              );
            })}
          </div>

          <GlassCard
            accentColor={activeIndex === 3 ? THEME.emerald : THEME.cyan}
            style={{
              padding: 26,
              display: "grid",
              gridTemplateColumns: "1.15fr 1fr",
              gap: 28,
              alignItems: "center",
              minHeight: 330,
            }}
          >
            <div
              style={{
                background: "#FFFFFF",
                borderRadius: 18,
                padding: 14,
                height: 270,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                transform: `scale(${interpolate(cardSpring, [0, 1], [0.92, 1])})`,
                opacity: cardSpring,
              }}
            >
              <Img
                src={steps[activeIndex].img}
                style={{
                  ...steps[activeIndex].crop,
                  maxWidth: "100%",
                  maxHeight: "100%",
                  objectFit: "contain",
                  borderRadius: 10,
                }}
              />
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 14,
                opacity: cardSpring,
                transform: `translateX(${interpolate(cardSpring, [0, 1], [24, 0])}px)`,
              }}
            >
              <div
                style={{
                  fontSize: 16,
                  fontWeight: 800,
                  color: activeIndex === 3 ? THEME.emerald : THEME.cyan,
                  letterSpacing: "0.1em",
                }}
              >
                LANGKAH {steps[activeIndex].num}
              </div>
              <div style={{ fontSize: 30, fontWeight: 800, color: "#FFFFFF", lineHeight: 1.2 }}>
                {steps[activeIndex].title}
              </div>
              <div style={{ fontSize: 20, color: THEME.textSecondary, lineHeight: 1.5 }}>
                {steps[activeIndex].desc}
              </div>

              <div style={{ display: "flex", gap: 12, marginTop: 8, flexWrap: "wrap" }}>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "8px 14px",
                    borderRadius: 999,
                    background: "rgba(16, 185, 129, 0.18)",
                    color: THEME.emerald,
                    fontSize: 15,
                    fontWeight: 700,
                  }}
                >
                  <ShieldCheck size={18} /> Akta PDPA 2010
                </span>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "8px 14px",
                    borderRadius: 999,
                    background: "rgba(0, 212, 255, 0.15)",
                    color: THEME.cyan,
                    fontSize: 15,
                    fontWeight: 700,
                  }}
                >
                  <Camera size={18} /> JPG / PNG / WEBP
                </span>
              </div>
            </div>
          </GlassCard>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
