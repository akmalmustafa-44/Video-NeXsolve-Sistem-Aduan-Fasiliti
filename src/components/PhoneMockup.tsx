import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../data/assets";

export const PhoneMockup: React.FC<{
  src: string;
  delay?: number;
  rotateYDeg?: number;
  width?: number;
  /** Pilihan: potong tangkapan skrin desktop kepada lajur borang (CSS object-view-box). */
  viewBox?: string;
}> = ({ src, delay = 0, rotateYDeg = 10, width = 370, viewBox }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: frame - delay,
    fps,
    config: { damping: 14, stiffness: 90 },
  });

  const floatY = Math.sin(frame / 28) * 7;
  const dynamicRotY = rotateYDeg + Math.sin(frame / 45) * 3;

  return (
    <div
      style={{
        perspective: 1400,
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [60, 0]) + floatY}px)`,
      }}
    >
      <div
        style={{
          width,
          height: width * 1.98,
          borderRadius: 46,
          padding: 13,
          background: "linear-gradient(145deg, #1E293B 0%, #090F1E 100%)",
          border: "3px solid rgba(255,255,255,0.22)",
          boxShadow: `0 35px 80px rgba(0,0,0,0.65), 0 0 40px ${THEME.cyan}26`,
          transform: `rotateY(${dynamicRotY}deg)`,
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 22,
            left: "50%",
            transform: "translateX(-50%)",
            width: 108,
            height: 24,
            borderRadius: 999,
            background: "#020617",
            zIndex: 10,
          }}
        />
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 34,
            overflow: "hidden",
            background: "#FFFFFF",
          }}
        >
          <Img
            src={src}
            style={
              viewBox
                ? { objectViewBox: viewBox, width: "100%", height: "auto", display: "block" }
                : {
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "top center",
                  }
            }
          />
        </div>
      </div>
    </div>
  );
};
