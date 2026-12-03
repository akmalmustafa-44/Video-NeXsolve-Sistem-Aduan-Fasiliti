import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../data/assets";

export const OdometerGauge: React.FC<{
  label: string;
  targetPercent: number;
  countText: string;
  delay?: number;
  size?: number;
  accent?: string;
}> = ({
  label,
  targetPercent,
  countText,
  delay = 0,
  size = 240,
  accent = THEME.emerald,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 12, stiffness: 70, mass: 1.1 },
  });

  const currentVal = interpolate(progress, [0, 1], [0, targetPercent]);
  const needleAngle = interpolate(currentVal, [0, 100], [-120, 120]);

  const radius = 84;
  const cx = 120;
  const cy = 120;
  const arcLength = Math.PI * radius * (240 / 180);
  const dashOffset = arcLength * (1 - currentVal / 100);
  const gradId = `grad-${label.replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "18px 20px",
        borderRadius: 22,
        background: "rgba(9, 20, 44, 0.85)",
        border: `1.5px solid ${accent}66`,
        boxShadow: `0 18px 40px rgba(0,0,0,0.4), 0 0 28px ${accent}22`,
        width: size,
        fontFamily: THEME.fontFamily,
      }}
    >
      <div
        style={{
          fontSize: 15,
          fontWeight: 700,
          letterSpacing: "0.08em",
          color: THEME.textSecondary,
          textTransform: "uppercase",
          marginBottom: 4,
        }}
      >
        {label}
      </div>

      <svg width={size - 24} height={(size - 24) * 0.78} viewBox="0 0 240 186">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={THEME.rose} />
            <stop offset="48%" stopColor={THEME.amber} />
            <stop offset="100%" stopColor={accent} />
          </linearGradient>
        </defs>

        <path
          d="M 47.25 162 A 84 84 0 1 1 192.75 162"
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={16}
          strokeLinecap="round"
        />

        <path
          d="M 47.25 162 A 84 84 0 1 1 192.75 162"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={16}
          strokeLinecap="round"
          strokeDasharray={arcLength}
          strokeDashoffset={dashOffset}
        />

        <g transform={`translate(${cx}, ${cy}) rotate(${needleAngle})`}>
          <polygon points="-5,12 0,-74 5,12" fill="#FFFFFF" />
          <circle cx={0} cy={0} r={10} fill={accent} stroke="#FFFFFF" strokeWidth={3} />
        </g>

        <text
          x={cx}
          y={166}
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize={34}
          fontWeight={800}
          fontFamily={THEME.fontFamily}
        >
          {Math.round(currentVal)}%
        </text>
      </svg>

      <div
        style={{
          marginTop: 2,
          padding: "4px 12px",
          borderRadius: 999,
          background: `${accent}22`,
          color: accent,
          fontSize: 13,
          fontWeight: 700,
        }}
      >
        {countText}
      </div>
    </div>
  );
};
