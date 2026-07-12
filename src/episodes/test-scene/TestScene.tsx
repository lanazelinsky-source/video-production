import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { SceneAsset } from "../../components/SceneAsset";
import { TextOverlay } from "../../components/TextOverlay";
import { Vignette } from "../../components/Vignette";
import { ParchmentBackground } from "../../components/ParchmentBackground";
import { Flash } from "../../components/Flash";
import { portalEasing } from "../../config/style";
import { scenes, TRANSITION_FRAMES } from "./timeline";

const [hook, arrival] = scenes;

// Keep the caption's fade-out comfortably clear of the dive-in and the
// cross-fade blend window, which starts `TRANSITION_FRAMES` before the
// scene's own end.
const hookTextDurationInFrames = Math.round(hook.durationInFrames * 0.6);

/**
 * A 15-second proof-of-concept of the channel's layered scene system:
 * a locked parchment background (rendered once, never re-mounted per
 * scene) with animated midground art and foreground characters/props
 * on top, each with explicit x/y/width/rotation control via
 * `SceneAsset`. The hook is a fast "portal" cold open — the camera
 * dives into an extreme close-up of the bridge object and arrives in
 * another era — followed by a second scene, at the channel's normal
 * unhurried pace, where a character walks into frame over a background.
 */
export const TestScene: React.FC = () => {
  return (
    <AbsoluteFill>
      <ParchmentBackground />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={hook.durationInFrames}>
          <AbsoluteFill>
            {/* Midground: the bridge object, dived into fast. */}
            <SceneAsset
              src={staticFile("episodes/test-scene/bridge-object.png")}
              durationInFrames={hook.durationInFrames}
              from={{ x: 50, y: 46, width: 42, rotation: -3 }}
              to={{ x: 50, y: 46, width: 260, rotation: -3 }}
              easing={portalEasing}
              edgeFade
            />
            <Flash peakFrame={hook.durationInFrames - TRANSITION_FRAMES} rampFrames={10} />
            <Sequence durationInFrames={hookTextDurationInFrames}>
              <TextOverlay
                durationInFrames={hookTextDurationInFrames}
                primary="Newburyport, 1795"
                fadeInFrames={6}
                fadeOutFrames={12}
              />
            </Sequence>
          </AbsoluteFill>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={arrival.durationInFrames}>
          <AbsoluteFill>
            {/* Midground: the era backdrop, settling with a slow Ken-Burns-style zoom. */}
            <SceneAsset
              src={staticFile("episodes/test-scene/scene-2-background.png")}
              durationInFrames={arrival.durationInFrames}
              from={{ x: 50, y: 44, width: 132 }}
              to={{ x: 50, y: 44, width: 120 }}
            />
            {/* Foreground: the character, sliding in and settling with a gentle walking bob. */}
            <SceneAsset
              src={staticFile("episodes/test-scene/character.png")}
              durationInFrames={arrival.durationInFrames}
              from={{ x: -8, y: 100, width: 20 }}
              to={{ x: 38, y: 100, width: 20 }}
              animateFrames={70}
              anchorY={100}
              bob={{ amplitudePx: 4, periodFrames: 40 }}
            />
          </AbsoluteFill>
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <Vignette />
    </AbsoluteFill>
  );
};
