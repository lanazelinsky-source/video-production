import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { KenBurns } from "../../components/KenBurns";
import { CharacterCutout } from "../../components/CharacterCutout";
import { TextOverlay } from "../../components/TextOverlay";
import { Vignette } from "../../components/Vignette";
import { ParchmentBackground } from "../../components/ParchmentBackground";
import { PhotoPlate } from "../../components/PhotoPlate";
import { Flash } from "../../components/Flash";
import { portalEasing } from "../../config/style";
import { scenes, TRANSITION_FRAMES } from "./timeline";

const [hook, arrival] = scenes;

// Keep the caption's fade-out comfortably clear of the dive-in and the
// cross-fade blend window, which starts `TRANSITION_FRAMES` before the
// scene's own end.
const hookTextDurationInFrames = Math.round(hook.durationInFrames * 0.6);

/**
 * A 15-second proof-of-concept: a fast "portal" hook — the camera dives
 * into an extreme close-up of the bridge object and arrives in another
 * era — followed by a second scene, at the channel's normal unhurried
 * pace, where a character walks into frame over a background.
 *
 * This is the shape every episode should follow: a parchment page via
 * `ParchmentBackground`, scene art framed via `PhotoPlate` + `KenBurns`,
 * characters via `CharacterCutout`, captions via `TextOverlay`, and
 * scenes chained with `TransitionSeries`.
 */
export const TestScene: React.FC = () => {
  return (
    <AbsoluteFill>
      <ParchmentBackground />
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={hook.durationInFrames}>
          <AbsoluteFill>
            <PhotoPlate>
              <KenBurns
                src={staticFile("episodes/test-scene/bridge-object.png")}
                durationInFrames={hook.durationInFrames}
                startScale={1}
                endScale={6}
                easing={portalEasing}
              />
              <Vignette />
              <Flash peakFrame={hook.durationInFrames - TRANSITION_FRAMES} rampFrames={10} />
            </PhotoPlate>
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
            <PhotoPlate>
              <KenBurns
                src={staticFile("episodes/test-scene/scene-2-background.png")}
                durationInFrames={arrival.durationInFrames}
                startScale={1.12}
                endScale={1.06}
                startOffset={{ x: 3, y: 0 }}
                endOffset={{ x: -3, y: 0 }}
              />
              <Vignette />
              <CharacterCutout
                src={staticFile("episodes/test-scene/character.png")}
                durationInFrames={arrival.durationInFrames}
                enterFrom="left"
                enterFrames={70}
                restXPercent={38}
                bottomPercent={0}
                widthPercent={26}
                bob
              />
            </PhotoPlate>
          </AbsoluteFill>
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
