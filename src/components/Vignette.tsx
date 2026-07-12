import { AbsoluteFill } from "remotion";
import { palette } from "../config/style";

/**
 * Subtle warm-sepia edge darkening over the whole frame. Render this
 * once at the episode's top level, alongside `ParchmentBackground` and
 * outside the `<TransitionSeries>`, so — like the background — it stays
 * constant across every scene instead of resetting per scene.
 */
export const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse at center, transparent 60%, ${palette.scrim} 100%)`,
    }}
  />
);
