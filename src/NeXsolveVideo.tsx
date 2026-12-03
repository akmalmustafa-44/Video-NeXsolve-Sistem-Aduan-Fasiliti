import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { fade } from "@remotion/transitions/fade";
import { wipe } from "@remotion/transitions/wipe";

import timeline from "./data/timeline.json";
import { KineticSubtitle } from "./components/KineticSubtitle";
import { SceneChrome } from "./components/SceneChrome";
import { SceneDurationProvider } from "./components/SceneDuration";

import { Scene01Hook } from "./scenes/Scene01Hook";
import { Scene02ProblemSectors } from "./scenes/Scene02ProblemSectors";
import { Scene03UserFlowPDPA } from "./scenes/Scene03UserFlowPDPA";
import { Scene04DashboardSLA } from "./scenes/Scene04DashboardSLA";
import { Scene05WorkflowClosedLoop } from "./scenes/Scene05WorkflowClosedLoop";
import { Scene06CSIAnalytics } from "./scenes/Scene06CSIAnalytics";
import { Scene07GovernancePDFExcel } from "./scenes/Scene07GovernancePDFExcel";
import { Scene08ImpactOutro } from "./scenes/Scene08ImpactOutro";

const SCENE_COMPONENTS = [
  Scene01Hook,
  Scene02ProblemSectors,
  Scene03UserFlowPDPA,
  Scene04DashboardSLA,
  Scene05WorkflowClosedLoop,
  Scene06CSIAnalytics,
  Scene07GovernancePDFExcel,
  Scene08ImpactOutro,
];

export const NeXsolveVideo: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const tFrames = timeline.transitionFrames;

  const getBgmVolume = (globalFrame: number): number => {
    const fadeIn = interpolate(globalFrame, [0, 45], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const fadeOut = interpolate(
      globalFrame,
      [durationInFrames - 75, durationInFrames],
      [1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );

    let duckFactor = 0;
    for (const sc of timeline.scenes) {
      const voStart = sc.startFrameGlobal + sc.voDelayFrames;
      const voEnd = voStart + sc.voDurationFrames;
      if (globalFrame >= voStart - 12 && globalFrame <= voEnd + 12) {
        const rampIn = interpolate(globalFrame, [voStart - 12, voStart + 6], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const rampOut = interpolate(globalFrame, [voEnd - 6, voEnd + 12], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        duckFactor = Math.max(duckFactor, Math.min(rampIn, rampOut));
      }
    }

    const baseVol = interpolate(duckFactor, [0, 1], [0.34, 0.12]);
    return baseVol * fadeIn * fadeOut;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#050E1E" }}>
      <Audio
        src={staticFile(timeline.bgmFile)}
        loop
        loopVolumeCurveBehavior="extend"
        volume={getBgmVolume}
      />

      {timeline.scenes.slice(1).map((sc) => (
        <Sequence
          key={`sfx-${sc.id}`}
          from={Math.max(0, sc.startFrameGlobal - 6)}
          durationInFrames={30}
        >
          <Audio src={staticFile(timeline.whooshFile)} volume={0.22} />
        </Sequence>
      ))}

      <TransitionSeries>
        {timeline.scenes.map((sc, idx) => {
          const SceneComp = SCENE_COMPONENTS[idx];
          const transitionPresentation =
            idx % 3 === 0
              ? slide({ direction: "from-right" })
              : idx % 3 === 1
              ? wipe({ direction: "from-left" })
              : fade();

          return (
            <React.Fragment key={sc.id}>
              <TransitionSeries.Sequence durationInFrames={sc.durationInFrames}>
                <SceneDurationProvider durationInFrames={sc.durationInFrames}>
                  <AbsoluteFill>
                    <SceneComp />
                    <SceneChrome badge={sc.badge} />
                    <KineticSubtitle
                      captions={sc.captions}
                      voDelayFrames={sc.voDelayFrames}
                    />
                    <Sequence from={sc.voDelayFrames}>
                      <Audio src={staticFile(sc.audioFile)} volume={1.0} />
                    </Sequence>
                  </AbsoluteFill>
                </SceneDurationProvider>
              </TransitionSeries.Sequence>

              {idx < timeline.scenes.length - 1 && (
                <TransitionSeries.Transition
                  presentation={transitionPresentation as never}
                  timing={springTiming({
                    config: { damping: 200 },
                    durationInFrames: tFrames,
                  })}
                />
              )}
            </React.Fragment>
          );
        })}
      </TransitionSeries>
    </AbsoluteFill>
  );
};
