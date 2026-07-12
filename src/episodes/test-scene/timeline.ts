import { layOutCrossfadeScenes, secondsToFrames } from "../../lib/timing";
import { fps } from "../../config/style";

/**
 * This is the pattern every episode follows: listen to the voiceover,
 * write down the second each scene should be on screen, and let
 * `layOutCrossfadeScenes` turn that into frame counts. Once a real
 * voiceover.mp3 exists for this episode, these `startSeconds` values
 * should match exactly where the narration reaches that beat.
 *
 * This episode's hook is a "portal" cold open — the camera dives into
 * the bridge object and arrives in another era, fast, rather than the
 * usual slow Ken Burns pace. That's a deliberate exception (see
 * `portalEasing` in `config/style.ts`); everything after the cut
 * settles back into the channel's normal unhurried pace.
 */

export const TOTAL_SECONDS = 15;
export const TRANSITION_FRAMES = 12; // ~0.4s — a quick snap, not a slow dissolve

const cues = [
  {
    id: "hook",
    startSeconds: 0,
    // The date/place caption fades in shortly after the ECU appears,
    // and clears out before the dive-in accelerates — narration starts
    // on frame 1, text follows it.
    textAppearSeconds: 0.2,
  },
  {
    id: "arrival",
    startSeconds: 2.5,
  },
] as const;

export const scenes = layOutCrossfadeScenes(cues, fps, TOTAL_SECONDS, [TRANSITION_FRAMES]);

export const totalDurationInFrames = secondsToFrames(TOTAL_SECONDS, fps);
