import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { THEME } from "../data/assets";

export const BackgroundGrid: React.FC<{ accent?: string }> = ({
  accent = THEME.cyan,
}) => {
  const frame = useCurrentFrame();
  const offsetX = (frame * 0.6) % 64;
  const offsetY = (frame * 0.4) % 64;
  const pulse = 0.22 + Math.sin(frame / 45) * 0.06;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 20% 20%, ${THEME.bgMid} 0%, ${THEME.bgDark} 70%)`,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: -64,
          backgroundImage: `
            linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)
          `,
          backgroundSize: "64px 64px",
          transform: `translate(${offsetX}px, ${offsetY}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: -220,
          right: -180,
          width: 760,
          height: 760,
          borderRadius: "50%",
          background: accent,
          opacity: pulse,
          filter: "blur(140px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -260,
          left: -200,
          width: 720,
          height: 720,
          borderRadius: "50%",
          background: THEME.royal,
          opacity: 0.22,
          filter: "blur(150px)",
        }}
      />
    </AbsoluteFill>
  );
};
