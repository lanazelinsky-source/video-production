import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { palette } from "../config/style";

export type FlashProps = {
  /** The frame (local to the enclosing Sequence) where opacity peaks. */
  peakFrame: number;
  /** Frames to ramp up to / back down from the peak. */
  rampFrames?: number;
  maxOpacity?: number;
  color?: string;
};

/**
 * A brief full-frame color pulse. Used for the "passing through the
 * bridge object" cold open — a quick flash of light at the peak of the
 * dive-in zoom sells the sensation of crossing into another era, this
 * is the one place on the channel where a snap effect is intentional.
 */
export const Flash: React.FC<FlashProps> = ({
  peakFrame,
  rampFrames = 6,
  maxOpacity = 0.9,
  color = palette.paper,
}) => {
  const frame = useCurrentFrame();

  const opacity = interpolate(
    frame,
    [peakFrame - rampFrames, peakFrame, peakFrame + rampFrames],
    [0, maxOpacity, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return <AbsoluteFill style={{ backgroundColor: color, opacity }} />;
};
