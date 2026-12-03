import React, { createContext, useContext } from "react";
import { useVideoConfig } from "remotion";

// Tempoh adegan semasa (frames). Dihantar secara eksplisit kerana di dalam
// <TransitionSeries>, useVideoConfig().durationInFrames memulangkan tempoh
// keseluruhan komposisi, bukan tempoh adegan.
const SceneDurationContext = createContext<number | null>(null);

export const SceneDurationProvider: React.FC<{
  durationInFrames: number;
  children: React.ReactNode;
}> = ({ durationInFrames, children }) => (
  <SceneDurationContext.Provider value={durationInFrames}>{children}</SceneDurationContext.Provider>
);

export const useSceneDuration = (): number => {
  const fromContext = useContext(SceneDurationContext);
  const { durationInFrames } = useVideoConfig();
  return fromContext ?? durationInFrames;
};
