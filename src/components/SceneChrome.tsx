import React from "react";
import { Img, useCurrentFrame } from "remotion";
import { ASSETS, THEME } from "../data/assets";
import { useSceneDuration } from "./SceneDuration";

export const SceneChrome: React.FC<{
  badge: string;
}> = ({ badge }) => {
  const frame = useCurrentFrame();
  const durationInFrames = useSceneDuration();
  const pct = Math.min(100, (frame / Math.max(1, durationInFrames)) * 100);

  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 28,
          left: 48,
          right: 48,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 60,
          pointerEvents: "none",
          fontFamily: THEME.fontFamily,
        }}
      >
        <div
          style={{
            padding: "9px 20px",
            borderRadius: 999,
            background: "rgba(5, 14, 30, 0.72)",
            border: "1px solid rgba(0, 212, 255, 0.42)",
            color: THEME.cyan,
            fontSize: 16,
            fontWeight: 800,
            letterSpacing: "0.1em",
            backdropFilter: "blur(10px)",
          }}
        >
          {badge}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "7px 16px",
            borderRadius: 999,
            background: "rgba(5, 14, 30, 0.65)",
            border: "1px solid rgba(255, 255, 255, 0.14)",
          }}
        >
          <Img
            src={ASSETS.logoNexsolve}
            style={{ height: 28, width: "auto", objectFit: "contain" }}
          />
          <span
            style={{
              color: "#E2E8F0",
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: "0.05em",
            }}
          >
            MENARA SSM PERAK
          </span>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 6,
          background: "rgba(255,255,255,0.12)",
          zIndex: 70,
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${THEME.royal}, ${THEME.cyan}, ${THEME.emerald})`,
            boxShadow: `0 0 14px ${THEME.cyan}`,
          }}
        />
      </div>
    </>
  );
};
