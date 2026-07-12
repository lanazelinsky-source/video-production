/**
 * Every episode's visuals are timed against a single voiceover MP3,
 * scrubbed in seconds (the unit you'll naturally use when listening
 * back to a narration track). These helpers turn a list of scene cues
 * — each just "this scene starts when narration hits second N" — into
 * the frame numbers `<TransitionSeries.Sequence>` needs.
 */

export const secondsToFrames = (seconds: number, fps: number): number =>
  Math.round(seconds * fps);

/**
 * `<TransitionSeries>` cross-fades "eat" frames from the tail of one
 * scene and the head of the next, so a scene's `durationInFrames` has
 * to be padded by the transition length that follows it, or the next
 * scene will visually arrive earlier than its narration timestamp.
 * This computes that padding for you from plain start timestamps.
 *
 * `transitionFramesBetween[i]` is the cross-fade length, in frames,
 * between scene i and scene i+1. Use 0 for a hard cut.
 */
export const layOutCrossfadeScenes = <T extends { startSeconds: number }>(
  scenes: readonly T[],
  fps: number,
  totalDurationSeconds: number,
  transitionFramesBetween: number[],
): Array<T & { durationInFrames: number }> => {
  const totalFrames = secondsToFrames(totalDurationSeconds, fps);

  return scenes.map((scene, i) => {
    const thisStart = secondsToFrames(scene.startSeconds, fps);
    const isLast = i === scenes.length - 1;

    if (isLast) {
      return { ...scene, durationInFrames: totalFrames - thisStart };
    }

    const nextStart = secondsToFrames(scenes[i + 1].startSeconds, fps);
    const transitionFrames = transitionFramesBetween[i] ?? 0;
    return { ...scene, durationInFrames: nextStart - thisStart + transitionFrames };
  });
};
