import { Easing } from "remotion";

/**
 * Shared design tokens. Keep the whole channel visually consistent by
 * always pulling colors, type, and easing from here instead of
 * hardcoding values in scene components.
 *
 * Every episode builds on a light, vintage-parchment page — `palette.paper`
 * is the base every scene sits on (see `ParchmentBackground` /
 * `PhotoPlate`), and `palette.ink` is the dark ink color for text and
 * linework on top of it.
 */

export const palette = {
  // Warm parchment — the base every scene builds on.
  paper: "#ece0c8",
  // Dark warm ink — primary text/linework color on the parchment.
  ink: "#2a2118",
  // Muted warm grey-brown, used for secondary shapes / plate borders.
  slate: "#8a7c68",
  // Desaturated blue-grey, alternate era backdrop tone (inside photo art).
  dusk: "#4d5c64",
  // The one warm accent color allowed by the style rules (brass/amber).
  accent: "#9c5f1e",
  // Warm sepia, low opacity — vignettes inside photo plates.
  scrim: "rgba(58, 42, 20, 0.35)",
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

/**
 * The one documented exception to "always slow": a cold open that
 * plunges into the bridge object to arrive in another era should
 * accelerate hard into the cut, like falling through it. Use only for
 * that specific "portal" moment, not for ordinary Ken Burns motion.
 */
export const portalEasing = Easing.in(Easing.cubic);

export const fps = 30;
