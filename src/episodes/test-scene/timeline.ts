import { layOutCrossfadeScenes, secondsToFrames } from "../../lib/timing";
import { fps } from "../../config/style";

/**
 * This is the pattern every episode follows: listen to the voiceover,
 * write down the second each scene should be on screen, and let
 * `layOutCrossfadeScenes` turn that into frame counts. Once a real
 * voiceover.mp3 exists for this episode, these `startSeconds` values
 * should match exactly where the narration reaches that beat.
 */

export const TOTAL_SECONDS = 15;
export const TRANSITION_FRAMES = 20; // ~0.67s cross-fade / match-cut

const cues = [
  {
    id: "hook",
    startSeconds: 0,
    // The date/place caption fades in shortly after the ECU appears,
    // not on frame 1 — narration starts on frame 1, text follows it.
    textAppearSeconds: 0.5,
  },
  {
    id: "arrival",
    startSeconds: 8,
  },
] as const;

export const scenes = layOutCrossfadeScenes(cues, fps, TOTAL_SECONDS, [TRANSITION_FRAMES]);

export const totalDurationInFrames = secondsToFrames(TOTAL_SECONDS, fps);
