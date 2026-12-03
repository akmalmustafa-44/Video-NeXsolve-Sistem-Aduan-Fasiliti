import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { MessageCircle, Mail, Camera, CheckCheck } from "lucide-react";
import { ASSETS, THEME, cropTo } from "../data/assets";
import { useSceneDuration } from "../components/SceneDuration";
import { BackgroundGrid } from "../components/BackgroundGrid";
import { GlassCard } from "../components/GlassCard";
import { KineticTitle } from "../components/KineticTitle";

export const Scene05WorkflowClosedLoop: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneDuration();

  const stages = [
    "1. Aduan Diterima Daripada Pengadu",
    "2. Agihan Tugasan & Penetapan SLA",
    "3. Pembaikan Fizikal di Tapak (FM)",
    "4. Pemeriksaan & Pengesahan Juruteknik",
    "5. Kelulusan Penutupan Kes (Executive)",
  ];

  const activeStage = Math.min(4, Math.floor((frame / (durationInFrames * 0.72)) * 5));

  const toastProg = spring({
    frame: frame - 75,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const proofSwitch = Math.floor(durationInFrames * 0.56);
  const rightImg = frame < proofSwitch ? ASSETS.fmProof : ASSETS.closeApproval;
  const rightCrop = cropTo(frame < proofSwitch ? "fmProof" : "closeApproval");
  const rightTitle =
    frame < proofSwitch
      ? "WAJIB: Muat Naik Bukti Bergambar FM"
      : "Kelulusan Penutupan Kes & Auto-Emel Rating";

  return (
    <AbsoluteFill style={{ fontFamily: THEME.fontFamily }}>
      <BackgroundGrid accent={THEME.cyan} />

      <div
        style={{
          position: "absolute",
          top: 96,
          right: 68,
          zIndex: 45,
          display: "flex",
          gap: 14,
          opacity: toastProg,
          transform: `translateX(${interpolate(toastProg, [0, 1], [120, 0])}px)`,
        }}
      >
        <div
          style={{
            padding: "12px 18px",
            borderRadius: 16,
            background: "rgba(16, 185, 129, 0.94)",
            color: "#052E16",
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontWeight: 800,
            fontSize: 16,
            boxShadow: "0 14px 32px rgba(0,0,0,0.45)",
          }}
        >
          <MessageCircle size={22} />
          WhatsApp Terus ke Juruteknik!
        </div>
        <div
          style={{
            padding: "12px 18px",
            borderRadius: 16,
            background: "rgba(37, 99, 235, 0.94)",
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontWeight: 800,
            fontSize: 16,
            boxShadow: "0 14px 32px rgba(0,0,0,0.45)",
          }}
        >
          <Mail size={22} />
          Notifikasi E-mel Serta-Merta
        </div>
      </div>

      <AbsoluteFill
        style={{
          padding: "98px 75px 130px 75px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 24,
        }}
      >
        <KineticTitle
          kicker="MEKANISME KITARAN TERTUTUP (CLOSED-LOOP)"
          title="5 Peringkat Telus Dengan Bukti Bergambar Wajib"
          delay={4}
        />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "0.95fr 1.05fr 1fr",
            gap: 28,
            alignItems: "stretch",
            flex: 1,
          }}
        >
          <GlassCard
            delay={12}
            accentColor={`${THEME.cyan}66`}
            style={{
              padding: "24px 22px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div style={{ color: THEME.cyan, fontSize: 15, fontWeight: 800, letterSpacing: "0.1em" }}>
              TIKET #2026-178 • TANDAS ARAS 9
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {stages.map((st, idx) => {
                const done = idx <= activeStage;
                const current = idx === activeStage;
                return (
                  <div
                    key={st}
                    style={{
                      padding: "14px 16px",
                      borderRadius: 14,
                      background: current
                        ? "rgba(0, 212, 255, 0.2)"
                        : done
                        ? "rgba(16, 185, 129, 0.14)"
                        : "rgba(255,255,255,0.04)",
                      border: current
                        ? `2px solid ${THEME.cyan}`
                        : done
                        ? `1px solid ${THEME.emerald}88`
                        : "1px solid rgba(255,255,255,0.1)",
                      color: done ? "#FFFFFF" : THEME.textSecondary,
                      fontSize: 17,
                      fontWeight: current ? 800 : 600,
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <CheckCheck
                      size={20}
                      color={current ? THEME.cyan : done ? THEME.emerald : "#475569"}
                    />
                    <span>{st}</span>
                  </div>
                );
              })}
            </div>
          </GlassCard>

          <GlassCard
            delay={22}
            accentColor={`${THEME.royal}99`}
            style={{
              padding: 16,
              background: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Img
              src={ASSETS.progressFlow}
              style={{
                ...cropTo("progressFlow"),
                width: "100%",
                height: "100%",
                maxHeight: 500,
                objectFit: "contain",
              }}
            />
          </GlassCard>

          <GlassCard
            delay={32}
            accentColor={frame < proofSwitch ? THEME.amber : THEME.emerald}
            style={{
              padding: 22,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 16,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Camera size={22} color={frame < proofSwitch ? THEME.amber : THEME.emerald} />
              <span
                style={{
                  color: frame < proofSwitch ? THEME.amber : THEME.emerald,
                  fontSize: 16,
                  fontWeight: 800,
                }}
              >
                {rightTitle}
              </span>
            </div>

            <div
              style={{
                flex: 1,
                background: "#FFFFFF",
                borderRadius: 16,
                padding: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Img
                src={rightImg}
                style={{ ...rightCrop, maxWidth: "100%", maxHeight: 380, objectFit: "contain" }}
              />
            </div>

            <div style={{ color: "#CBD5E1", fontSize: 16, lineHeight: 1.45 }}>
              {frame < proofSwitch
                ? "Pasukan FM wajib memuat naik gambar bukti pembaikan sebelum juruteknik membuat pengesahan tapak."
                : "Setelah diluluskan Executive, pautan penilaian 5 bintang dihantar automatik ke e-mel pengadu."}
            </div>
          </GlassCard>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
