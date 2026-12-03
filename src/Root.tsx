import React from "react";
import { Composition } from "remotion";
import { NeXsolveVideo } from "./NeXsolveVideo";
import timeline from "./data/timeline.json";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="NeXsolveMaster"
      component={NeXsolveVideo}
      durationInFrames={timeline.totalDurationInFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
