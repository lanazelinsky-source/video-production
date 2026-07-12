import { AbsoluteFill } from "remotion";
import { palette } from "../config/style";

/**
 * Subtle warm-sepia edge darkening, meant to sit inside a `PhotoPlate` —
 * reads as a vintage photograph's natural vignette, not a cinematic scrim.
 * Captions live on the parchment now, not over the art, so this no longer
 * needs to darken for text legibility.
 */
export const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse at center, transparent 60%, ${palette.scrim} 100%)`,
    }}
  />
);
