import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../data/assets";

export const KineticTitle: React.FC<{
  kicker?: string;
  title: string;
  subtitle?: string;
  delay?: number;
  align?: "left" | "center";
  accentColor?: string;
}> = ({
  kicker,
  title,
  subtitle,
  delay = 0,
  align = "left",
  accentColor = THEME.cyan,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = title.split(" ");

  const kickerProg = spring({
    frame: frame - delay,
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const subProg = spring({
    frame: frame - (delay + 14),
    fps,
    config: { damping: 16, stiffness: 100 },
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: align === "center" ? "center" : "flex-start",
        textAlign: align,
        fontFamily: THEME.fontFamily,
      }}
    >
      {kicker && (
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 18px",
            borderRadius: 999,
            background: `${accentColor}20`,
            border: `1px solid ${accentColor}88`,
            color: accentColor,
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            marginBottom: 16,
            opacity: kickerProg,
            transform: `translateY(${interpolate(kickerProg, [0, 1], [16, 0])}px)`,
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: "50%",
              background: accentColor,
              boxShadow: `0 0 12px ${accentColor}`,
            }}
          />
          {kicker}
        </div>
      )}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: align === "center" ? "center" : "flex-start",
          gap: "8px 14px",
          maxWidth: 1150,
        }}
      >
        {words.map((word, idx) => {
          const p = spring({
            frame: frame - (delay + 3 + idx * 3),
            fps,
            config: { damping: 14, stiffness: 130 },
          });
          return (
            <span
              key={`${word}-${idx}`}
              style={{
                fontSize: 58,
                fontWeight: 800,
                lineHeight: 1.12,
                color: THEME.textPrimary,
                letterSpacing: "-0.02em",
                display: "inline-block",
                opacity: p,
                transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px)`,
              }}
            >
              {word}
            </span>
          );
        })}
      </div>

      {subtitle && (
        <p
          style={{
            marginTop: 14,
            fontSize: 24,
            lineHeight: 1.5,
            color: THEME.textSecondary,
            maxWidth: 920,
            opacity: subProg,
            transform: `translateY(${interpolate(subProg, [0, 1], [18, 0])}px)`,
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
};
