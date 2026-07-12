import { AbsoluteFill } from "remotion";
import { palette } from "../config/style";

/**
 * Subtle edge darkening + bottom scrim, laid over a background so text
 * overlays stay legible without a hard box behind them.
 */
export const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse at center, transparent 55%, ${palette.scrim} 100%),
        linear-gradient(to top, ${palette.scrim} 0%, transparent 35%)`,
    }}
  />
);
