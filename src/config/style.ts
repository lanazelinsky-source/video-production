import { Easing } from "remotion";

/**
 * Shared design tokens. Keep the whole channel visually consistent by
 * always pulling colors, type, and easing from here instead of
 * hardcoding values in scene components.
 */

export const palette = {
  // Near-black warm charcoal — base background for every scene.
  ink: "#1c1a17",
  // Muted mid-tone, used for secondary shapes / vignette layers.
  slate: "#4a463f",
  // Desaturated blue-grey, alternate era backdrop tone.
  dusk: "#3c4a52",
  // Warm paper tone — primary text color on dark backgrounds.
  paper: "#ede6d6",
  // The one warm accent color allowed by the style rules (brass/amber).
  accent: "#c98a3b",
  // Low-opacity black for vignettes and scrims behind text.
  scrim: "rgba(10, 9, 7, 0.55)",
} as const;

export const type = {
  serif:
    '"Iowan Old Style", "Palatino Linotype", "URW Palladio L", Palatino, Georgia, serif',
} as const;

/**
 * Every animation on this channel should feel unhurried. Prefer this
 * easing (a slow ease-in-out) over linear or bouncy curves so motion
 * reads as deliberate camera work, not a UI transition.
 */
export const documentaryEasing = Easing.bezier(0.33, 0, 0.2, 1);

export const fps = 30;
