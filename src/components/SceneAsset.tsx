import { Img, interpolate, useCurrentFrame } from "remotion";
import { documentaryEasing } from "../config/style";

export type AssetPose = {
  /** Position of the asset's anchor point, percent of frame width (0-100). */
  x: number;
  /** Position of the asset's anchor point, percent of frame height (0-100). */
  y: number;
  /** Rendered width, percent of frame width. Height follows the image's own aspect ratio unless `height` is set. */
  width: number;
  /** Optional explicit height, percent of frame height — overrides aspect ratio (allows a deliberate stretch/cover). */
  height?: number;
  /** Rotation in degrees. */
  rotation?: number;
};

export type SceneAssetProps = {
  src: string;
  /** Local duration this layer is mounted for, in frames. */
  durationInFrames: number;
  /** Starting pose (or the only pose, for a static asset). */
  from: AssetPose;
  /** Ending pose. Omit for a static asset that doesn't move. */
  to?: AssetPose;
  /** How many frames the from -> to move takes; the asset holds at `to` afterward. Defaults to the full `durationInFrames`. */
  animateFrames?: number;
  /** Defaults to `documentaryEasing` — override only for a documented exception (e.g. `portalEasing`). */
  easing?: (input: number) => number;
  /** Where within the asset's own box (0-100) the `x`/`y` position refers to. Default 50/50 = center. E.g. 50/100 for a standing character anchored at its feet. */
  anchorX?: number;
  anchorY?: number;
  /** Soft alpha falloff at the edges, so rectangular art blends into the parchment instead of showing a hard edge. */
  edgeFade?: boolean;
  fadeInFrames?: number;
  fadeOutFrames?: number;
  /** Gentle continuous sine bob added on top of the animated position, e.g. for a "walking" character. */
  bob?: { amplitudePx: number; periodFrames: number };
};

const interpPose = (
  frame: number,
  from: AssetPose,
  to: AssetPose | undefined,
  animateFrames: number,
  easing: (input: number) => number,
): { x: number; y: number; width: number; height?: number; rotation: number } => {
  if (!to) {
    return { x: from.x, y: from.y, width: from.width, height: from.height, rotation: from.rotation ?? 0 };
  }
  const opts = { easing, extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
  return {
    x: interpolate(frame, [0, animateFrames], [from.x, to.x], opts),
    y: interpolate(frame, [0, animateFrames], [from.y, to.y], opts),
    width: interpolate(frame, [0, animateFrames], [from.width, to.width], opts),
    height:
      from.height !== undefined && to.height !== undefined
        ? interpolate(frame, [0, animateFrames], [from.height, to.height], opts)
        : undefined,
    rotation: interpolate(frame, [0, animateFrames], [from.rotation ?? 0, to.rotation ?? 0], opts),
  };
};

/**
 * A single scene layer with full scale/position/rotation control — the
 * one primitive used for background art, midground set pieces, and
 * foreground characters/props alike. Nothing is implicitly full-bleed
 * or auto-placed: every asset's size and position is an explicit pose.
 */
export const SceneAsset: React.FC<SceneAssetProps> = ({
  src,
  durationInFrames,
  from,
  to,
  animateFrames,
  easing = documentaryEasing,
  anchorX = 50,
  anchorY = 50,
  edgeFade = false,
  fadeInFrames = 0,
  fadeOutFrames = 0,
  bob,
}) => {
  const frame = useCurrentFrame();
  const pose = interpPose(frame, from, to, animateFrames ?? durationInFrames, easing);

  const bobY = bob ? Math.sin((frame / bob.periodFrames) * Math.PI * 2) * bob.amplitudePx : 0;

  const fadeInOpacity =
    fadeInFrames > 0
      ? interpolate(frame, [0, fadeInFrames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 1;
  const fadeOutOpacity =
    fadeOutFrames > 0
      ? interpolate(frame, [durationInFrames - fadeOutFrames, durationInFrames], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  const opacity = Math.min(fadeInOpacity, fadeOutOpacity);

  const maskImage = edgeFade ? "radial-gradient(ellipse at center, black 55%, transparent 100%)" : undefined;

  return (
    <Img
      src={src}
      style={{
        position: "absolute",
        left: `${pose.x}%`,
        top: `${pose.y}%`,
        width: `${pose.width}%`,
        height: pose.height !== undefined ? `${pose.height}%` : "auto",
        transform: `translate(${-anchorX}%, ${-anchorY}%) translateY(${bobY}px) rotate(${pose.rotation}deg)`,
        opacity,
        maskImage,
        WebkitMaskImage: maskImage,
      }}
    />
  );
};
