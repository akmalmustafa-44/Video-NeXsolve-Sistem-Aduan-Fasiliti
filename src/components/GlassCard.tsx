import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../data/assets";

export const GlassCard: React.FC<{
  children: React.ReactNode;
  delay?: number;
  style?: React.CSSProperties;
  accentColor?: string;
}> = ({ children, delay = 0, style, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const prog = spring({
    frame: frame - delay,
    fps,
    config: { damping: 14, stiffness: 110, mass: 0.9 },
  });

  const translateY = interpolate(prog, [0, 1], [40, 0]);
  const opacity = interpolate(prog, [0, 1], [0, 1]);
  const scale = interpolate(prog, [0, 1], [0.95, 1]);

  return (
    <div
      style={{
        background: THEME.glassBg,
        border: `1.5px solid ${accentColor ?? THEME.glassBorder}`,
        borderRadius: 24,
        boxShadow: accentColor
          ? `0 24px 60px rgba(0,0,0,0.45), 0 0 36px ${accentColor}33`
          : "0 24px 60px rgba(0,0,0,0.45)",
        backdropFilter: "blur(18px)",
        transform: `translateY(${translateY}px) scale(${scale})`,
        opacity,
        overflow: "hidden",
        ...style,
      }}
    >
      {children}
    </div>
  );
};
