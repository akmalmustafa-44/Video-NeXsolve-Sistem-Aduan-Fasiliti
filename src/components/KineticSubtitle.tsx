import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../data/assets";

export interface CaptionSegment {
  text: string;
  startSec: number;
  endSec: number;
}

export const KineticSubtitle: React.FC<{
  captions: CaptionSegment[];
  voDelayFrames: number;
}> = ({ captions, voDelayFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const voSec = (frame - voDelayFrames) / fps;
  if (voSec < 0) return null;

  const active = captions.find((c) => voSec >= c.startSec && voSec <= c.endSec + 0.12);
  if (!active) return null;

  const localSec = voSec - active.startSec;
  const opacity = interpolate(localSec, [0, 0.14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const translateY = interpolate(localSec, [0, 0.16], [10, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 36,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 50,
      }}
    >
      <div
        style={{
          maxWidth: 1320,
          padding: "14px 30px",
          borderRadius: 16,
          background: "rgba(5, 14, 30, 0.84)",
          border: "1px solid rgba(0, 212, 255, 0.35)",
          boxShadow: "0 14px 36px rgba(0, 0, 0, 0.5)",
          color: "#FFFFFF",
          fontFamily: THEME.fontFamily,
          fontSize: 27,
          fontWeight: 600,
          lineHeight: 1.38,
          textAlign: "center",
          opacity,
          transform: `translateY(${translateY}px)`,
        }}
      >
        {active.text}
      </div>
    </div>
  );
};
