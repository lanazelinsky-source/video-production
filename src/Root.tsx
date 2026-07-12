import { Composition } from "remotion";
import "./index.css";
import { TestScene } from "./episodes/test-scene/TestScene";
import { totalDurationInFrames } from "./episodes/test-scene/timeline";
import { fps } from "./config/style";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TestScene"
        component={TestScene}
        durationInFrames={totalDurationInFrames}
        fps={fps}
        width={1920}
        height={1080}
      />
    </>
  );
};
