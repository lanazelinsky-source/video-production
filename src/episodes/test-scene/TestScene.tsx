import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { KenBurns } from "../../components/KenBurns";
import { CharacterCutout } from "../../components/CharacterCutout";
import { TextOverlay } from "../../components/TextOverlay";
import { Vignette } from "../../components/Vignette";
import { palette } from "../../config/style";
import { scenes, TRANSITION_FRAMES } from "./timeline";

const [hook, arrival] = scenes;

// Keep the caption's fade-out comfortably clear of the cross-fade blend
// window, which starts `TRANSITION_FRAMES` before the scene's own end.
const hookTextDurationInFrames = hook.durationInFrames - TRANSITION_FRAMES - 15;

/**
 * A 15-second proof-of-concept: an extreme close-up hook with a
 * date/place caption, cross-fading (match-cut) into a second scene
 * where a character walks into frame over a background.
 *
 * This is the shape every episode should follow: background art via
 * `KenBurns`, characters via `CharacterCutout`, captions via
 * `TextOverlay`, and scenes chained with `TransitionSeries`.
 */
export const TestScene: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: palette.ink }}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={hook.durationInFrames}>
          <AbsoluteFill>
            <KenBurns
              src={staticFile("episodes/test-scene/bridge-object.png")}
              durationInFrames={hook.durationInFrames}
              startScale={1}
              endScale={1.18}
            />
            <Vignette />
            <Sequence durationInFrames={hookTextDurationInFrames}>
              <TextOverlay
                durationInFrames={hookTextDurationInFrames}
                primary="Newburyport, 1795"
                fadeInFrames={15}
                fadeOutFrames={25}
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
            <KenBurns
              src={staticFile("episodes/test-scene/scene-2-background.png")}
              durationInFrames={arrival.durationInFrames}
              startScale={1.08}
              endScale={1}
              startOffset={{ x: 3, y: 0 }}
              endOffset={{ x: -3, y: 0 }}
            />
            <Vignette />
            <CharacterCutout
              src={staticFile("episodes/test-scene/character.png")}
              durationInFrames={arrival.durationInFrames}
              enterFrom="left"
              enterFrames={45}
              restXPercent={38}
              bottomPercent={0}
              widthPercent={26}
              bob
            />
          </AbsoluteFill>
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
