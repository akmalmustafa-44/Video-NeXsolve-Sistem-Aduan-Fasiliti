import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Flame, Clock, CheckCircle, Sliders } from "lucide-react";
import { ASSETS, THEME, cropTo } from "../data/assets";
import { useSceneDuration } from "../components/SceneDuration";
import { BackgroundGrid } from "../components/BackgroundGrid";
import { GlassCard } from "../components/GlassCard";
import { KineticTitle } from "../components/KineticTitle";
import { OdometerGauge } from "../components/OdometerGauge";

export const Scene04DashboardSLA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneDuration();

  const splitFrame = Math.floor(durationInFrames * 0.52);
  const showAssignPopup = frame >= splitFrame;

  const popupProg = spring({
    frame: frame - splitFrame,
    fps,
    config: { damping: 13, stiffness: 100 },
  });

  const dashZoom = interpolate(frame, [0, splitFrame], [1.0, 1.04], {
    extrapolateRight: "clamp",
  });

  const slaTiers = [
    {
      level: "HIGH PRIORITY",
      time: "1 JAM",
      desc: "Kecemasan kritikal — kebocoran utama, elektrik terputus, keselamatan segera.",
      color: THEME.rose,
      icon: Flame,
    },
    {
      level: "MEDIUM PRIORITY",
      time: "2 HARI",
      desc: "Kerosakan operasi — tandas tersumbat, penyaman udara tidak sejuk.",
      color: THEME.amber,
      icon: Clock,
    },
    {
      level: "LOW PRIORITY",
      time: "5 HARI",
      desc: "Penyelenggaraan minor — cat kusam, kemasan struktur ringan.",
      color: THEME.emerald,
      icon: CheckCircle,
    },
  ];

  return (
    <AbsoluteFill style={{ fontFamily: THEME.fontFamily }}>
      <BackgroundGrid accent={THEME.emerald} />

      <AbsoluteFill
        style={{
          padding: "98px 80px 130px 80px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 24,
        }}
      >
        <KineticTitle
          kicker="INOVASI TERAS NEXSOLVE"
          title="Pusat Kawalan & Meter Odometer SLA Masa Nyata"
          accentColor={THEME.emerald}
          delay={4}
        />

        {!showAssignPopup ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.45fr 0.85fr",
              gap: 32,
              alignItems: "center",
              flex: 1,
            }}
          >
            <GlassCard
              delay={12}
              accentColor={`${THEME.cyan}88`}
              style={{ height: 590, position: "relative" }}
            >
              <Img
                src={ASSETS.adminDashboard}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "top left",
                  transform: `scale(${dashZoom})`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 18,
                  left: 18,
                  padding: "10px 18px",
                  borderRadius: 12,
                  background: "rgba(5, 14, 30, 0.86)",
                  border: `1px solid ${THEME.cyan}`,
                  color: "#FFFFFF",
                  fontSize: 16,
                  fontWeight: 700,
                }}
              >
                7 Kluster Meter SLA • Penapis Agensi, Status & Prioriti Masa Nyata
              </div>
            </GlassCard>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <OdometerGauge
                label="METER SSM"
                targetPercent={99}
                countText="125 Kes • Patuh"
                delay={24}
                size={255}
                accent={THEME.emerald}
              />
              <OdometerGauge
                label="METER MyIPO"
                targetPercent={100}
                countText="100% Patuh SLA"
                delay={36}
                size={255}
                accent={THEME.cyan}
              />
              <OdometerGauge
                label="METER JPPH"
                targetPercent={100}
                countText="100% Patuh SLA"
                delay={48}
                size={255}
                accent={THEME.emerald}
              />
              <OdometerGauge
                label="ORANG AWAM"
                targetPercent={100}
                countText="44 Kes • Patuh"
                delay={60}
                size={255}
                accent={THEME.cyan}
              />
            </div>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1.1fr",
              gap: 40,
              alignItems: "center",
              flex: 1,
              opacity: popupProg,
              transform: `translateY(${interpolate(popupProg, [0, 1], [45, 0])}px)`,
            }}
          >
            <GlassCard
              accentColor={`${THEME.amber}99`}
              style={{
                padding: 24,
                background: "rgba(15, 29, 58, 0.9)",
                display: "flex",
                flexDirection: "column",
                gap: 16,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, color: THEME.amber }}>
                <Sliders size={22} />
                <span style={{ fontSize: 18, fontWeight: 800, letterSpacing: "0.06em" }}>
                  TETINGKAP POP-UP INTERAKTIF PENYELIA
                </span>
              </div>
              <div
                style={{
                  background: "#FFFFFF",
                  borderRadius: 16,
                  padding: 14,
                  height: 450,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Img
                  src={ASSETS.assignSla}
                  style={{ ...cropTo("assignSla"), maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                />
              </div>
            </GlassCard>

            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              {slaTiers.map((tier, idx) => {
                const Icon = tier.icon;
                const p = spring({
                  frame: frame - (splitFrame + 14 + idx * 14),
                  fps,
                  config: { damping: 14, stiffness: 110 },
                });
                return (
                  <div
                    key={tier.level}
                    style={{
                      padding: "24px 28px",
                      borderRadius: 22,
                      background: "rgba(11, 25, 52, 0.86)",
                      border: `2px solid ${tier.color}`,
                      boxShadow: `0 18px 40px rgba(0,0,0,0.4), 0 0 25px ${tier.color}28`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 20,
                      opacity: p,
                      transform: `translateX(${interpolate(p, [0, 1], [50, 0])}px)`,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                      <div
                        style={{
                          width: 60,
                          height: 60,
                          borderRadius: 16,
                          background: `${tier.color}24`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Icon size={30} color={tier.color} />
                      </div>
                      <div>
                        <div
                          style={{
                            color: tier.color,
                            fontSize: 16,
                            fontWeight: 800,
                            letterSpacing: "0.08em",
                          }}
                        >
                          {tier.level}
                        </div>
                        <div style={{ color: "#E2E8F0", fontSize: 19, marginTop: 4, lineHeight: 1.4 }}>
                          {tier.desc}
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        padding: "12px 22px",
                        borderRadius: 14,
                        background: tier.color,
                        color: "#050E1E",
                        fontSize: 24,
                        fontWeight: 900,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {tier.time}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
