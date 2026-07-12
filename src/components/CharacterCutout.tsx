import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { documentaryEasing } from "../config/style";

export type CharacterCutoutProps = {
  src: string;
  /** Total local duration this layer is on screen, in frames. */
  durationInFrames: number;
  /** Which edge the character slides in from. "none" places it at rest immediately. */
  enterFrom?: "left" | "right" | "none";
  /** How long the slide-in takes, in frames. */
  enterFrames?: number;
  /** Resting horizontal position, percent of frame width from the left, measured at the character's center. */
  restXPercent?: number;
  /** Distance from the bottom of the frame to the character's feet, percent of frame height. */
  bottomPercent?: number;
  /** Character width, percent of frame width. Height follows the image's aspect ratio. */
  widthPercent?: number;
  /** Gentle vertical bobbing while the character is "walking" (on screen). */
  bob?: boolean;
  bobAmplitudePx?: number;
  bobPeriodFrames?: number;
  fadeInFrames?: number;
  fadeOutFrames?: number;
};

/**
 * Simple cut-out motion for a transparent-background character PNG:
 * slide in from off-screen, gentle bob while "walking", fade in/out.
 * No rigging — this is a single flat image moved as one unit.
 */
export const CharacterCutout: React.FC<CharacterCutoutProps> = ({
  src,
  durationInFrames,
  enterFrom = "none",
  enterFrames = 24,
  restXPercent = 50,
  bottomPercent = 0,
  widthPercent = 30,
  bob = false,
  bobAmplitudePx = 4,
  bobPeriodFrames = 40,
  fadeInFrames = 0,
  fadeOutFrames = 0,
}) => {
  const frame = useCurrentFrame();

  const startXPercent =
    enterFrom === "left" ? -widthPercent : enterFrom === "right" ? 100 + widthPercent : restXPercent;

  const xPercent = interpolate(frame, [0, enterFrames], [startXPercent, restXPercent], {
    easing: documentaryEasing,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const bobY = bob
    ? Math.sin((frame / bobPeriodFrames) * Math.PI * 2) * bobAmplitudePx
    : 0;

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

  return (
    <AbsoluteFill>
      <Img
        src={src}
        style={{
          position: "absolute",
          left: `${xPercent}%`,
          bottom: `${bottomPercent}%`,
          width: `${widthPercent}%`,
          height: "auto",
          transform: `translate(-50%, ${bobY}px)`,
          opacity,
        }}
      />
    </AbsoluteFill>
  );
};
