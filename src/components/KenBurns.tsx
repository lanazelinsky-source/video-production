import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { documentaryEasing } from "../config/style";

export type KenBurnsProps = {
  src: string;
  durationInFrames: number;
  /** Zoom level at the first frame. 1 = no zoom. */
  startScale?: number;
  /** Zoom level at the last frame. */
  endScale?: number;
  /** Pan start, as a percent offset from center (-50..50). */
  startOffset?: { x: number; y: number };
  /** Pan end, as a percent offset from center (-50..50). */
  endOffset?: { x: number; y: number };
};

/**
 * A background image with a slow zoom/pan, in the spirit of Ken Burns
 * documentaries. Scale and pan are eased with `documentaryEasing` so the
 * move never reads as a UI animation.
 */
export const KenBurns: React.FC<KenBurnsProps> = ({
  src,
  durationInFrames,
  startScale = 1,
  endScale = 1.12,
  startOffset = { x: 0, y: 0 },
  endOffset = { x: 0, y: 0 },
}) => {
  const frame = useCurrentFrame();

  const scale = interpolate(frame, [0, durationInFrames], [startScale, endScale], {
    easing: documentaryEasing,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const offsetX = interpolate(frame, [0, durationInFrames], [startOffset.x, endOffset.x], {
    easing: documentaryEasing,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const offsetY = interpolate(frame, [0, durationInFrames], [startOffset.y, endOffset.y], {
    easing: documentaryEasing,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img
        src={src}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale}) translate(${offsetX}%, ${offsetY}%)`,
          transformOrigin: "center center",
        }}
      />
    </AbsoluteFill>
  );
};
