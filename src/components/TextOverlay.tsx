import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { palette, type } from "../config/style";

export type TextOverlayProps = {
  /** Total local duration this layer is on screen, in frames. */
  durationInFrames: number;
  /** e.g. "Newburyport, 1795" */
  primary: string;
  /** Optional second line, e.g. a quote attribution. */
  secondary?: string;
  variant?: "slug" | "quote";
  /**
   * "caption-strip" sits in the parchment margin below a `PhotoPlate`
   * (the default `PhotoPlate` inset leaves ~19% of the frame free at the
   * bottom for this). "lower-third"/"center" overlay the full frame,
   * for full-bleed scenes that don't use a `PhotoPlate`.
   */
  position?: "caption-strip" | "lower-third" | "center";
  fadeInFrames?: number;
  fadeOutFrames?: number;
};

/**
 * Caption-style text for dates, places, and quotes. Fades in with a
 * slight upward drift and holds — no slide/bounce, to keep it reading
 * as a documentary title card rather than a motion-graphics lower third.
 */
export const TextOverlay: React.FC<TextOverlayProps> = ({
  durationInFrames,
  primary,
  secondary,
  variant = "slug",
  position = "caption-strip",
  fadeInFrames = 20,
  fadeOutFrames = 20,
}) => {
  const frame = useCurrentFrame();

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

  const driftPx = interpolate(frame, [0, fadeInFrames], [10, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const containerStyle: React.CSSProperties =
    position === "caption-strip"
      ? { justifyContent: "flex-end", alignItems: "flex-start", padding: "0 9% 6% 9%" }
      : position === "lower-third"
        ? { justifyContent: "flex-end", alignItems: "flex-start", padding: "0 8% 10% 8%" }
        : { justifyContent: "center", alignItems: "center", padding: "0 12%" };

  return (
    <AbsoluteFill style={{ ...containerStyle, display: "flex", flexDirection: "column" }}>
      <div style={{ opacity, transform: `translateY(${driftPx}px)` }}>
        {variant === "slug" ? (
          <div
            style={{
              fontFamily: type.serif,
              color: palette.ink,
              fontSize: 40,
              letterSpacing: 3,
              textTransform: "uppercase",
              borderLeft: `3px solid ${palette.accent}`,
              paddingLeft: 20,
              textAlign: position === "center" ? "center" : "left",
            }}
          >
            {primary}
          </div>
        ) : (
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontFamily: type.serif,
                color: palette.ink,
                fontSize: 48,
                fontStyle: "italic",
                lineHeight: 1.35,
              }}
            >
              &ldquo;{primary}&rdquo;
            </div>
            {secondary ? (
              <div
                style={{
                  fontFamily: type.serif,
                  color: palette.accent,
                  fontSize: 24,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                  marginTop: 18,
                }}
              >
                {secondary}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
