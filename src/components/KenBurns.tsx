import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { documentaryEasing } from "../config/style";

export type KenBurnsProps = {
  src: string;
  durationInFrames: number;
  /** Zoom level at the first frame. 1 = no zoom. */
  startScale?: number;
  /** Zoom level at the last frame. */
  endScale?: number;
  /**
   * Pan start, as a percent offset from center (-50..50). Panning needs
   * overscan to cover the shift — keep scale at or above
   * `1 + 2 * maxOffsetPercent / 100` for the whole move, or the image
   * edge will reveal the plate behind it.
   */
  startOffset?: { x: number; y: number };
  /** Pan end, as a percent offset from center (-50..50). */
  endOffset?: { x: number; y: number };
  /**
   * Overrides the default `documentaryEasing`. Only reach for this for a
   * documented exception (e.g. `portalEasing` for a "diving into the
   * bridge object" cold open) — ordinary Ken Burns motion should stay slow.
   */
  easing?: (input: number) => number;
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
  easing = documentaryEasing,
}) => {
  const frame = useCurrentFrame();

  const scale = interpolate(frame, [0, durationInFrames], [startScale, endScale], {
    easing,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const offsetX = interpolate(frame, [0, durationInFrames], [startOffset.x, endOffset.x], {
    easing,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const offsetY = interpolate(frame, [0, durationInFrames], [startOffset.y, endOffset.y], {
    easing,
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
