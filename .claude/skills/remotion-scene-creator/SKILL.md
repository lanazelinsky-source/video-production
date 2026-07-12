---
name: remotion-scene-creator
description: Build a new episode/scene for this Remotion video-production project (locked parchment background, SceneAsset midground/foreground layers, voiceover-synced timeline). Use when the user wants to create a new episode, add a scene to an existing episode, or turn a set of character/background images and a voiceover into a rendered composition in this repo.
---

# Remotion Scene Creator

You're building an episode for this channel's Remotion pipeline: cinematic,
documentary-style ~6 minute YouTube videos, voiceover-driven, styled like Ken
Burns documentaries. **Read `CLAUDE.md` at the repo root first** — it's the
canonical, maintained reference for project structure, the layered scene
architecture (`ParchmentBackground` + `SceneAsset` + `Vignette`), the timeline
sync helpers, the style rules, and how to render. This skill is the workflow
wrapper around that doc; if the two ever disagree, trust `CLAUDE.md` and flag
the mismatch to the user rather than silently picking one.

## 1. Gather what you need before writing code

Don't guess at assets or pacing — ask the user (or check what's already in
`public/episodes/<episode-id>/` if resuming existing work):

- **Episode id** (folder-safe slug) and, ideally, the plot/beat sheet — what
  happens in each scene, in what order. Scale, position, rotation, and pacing
  choices should follow the plot, not a default template: a menacing reveal
  reads differently than a warm arrival, and the asset poses should say so.
- **Voiceover**: is `voiceover.mp3` ready to drop into
  `public/episodes/<episode-id>/`? If not yet available, build with
  placeholder timestamps and say clearly that timings are provisional.
- **Assets per scene**: background/midground art, character or prop cutouts
  (transparent PNGs), and whether any scene is a "bridge object" hook or
  match-cut that needs particular framing.
- **Scene beats in seconds**: when (in voiceover seconds) each scene should
  visually take over, and any sub-beats (a caption appearing, a character
  entering) within a scene.

If any of this is missing, ask before scaffolding — a wrong guess here means
redoing the timeline and every pose in the composition.

## 2. Scaffold

1. `src/episodes/<episode-id>/{<EpisodeName>.tsx,timeline.ts}`
2. `public/episodes/<episode-id>/` for that episode's images and
   `voiceover.mp3`.

## 3. Write `timeline.ts`

Use `layOutCrossfadeScenes` from `src/lib/timing.ts` — cues are plain
`{ id, startSeconds }` objects; it derives `durationInFrames` per scene,
already padded so cross-fades don't make later scenes arrive early. Use `0`
transition frames for a hard cut.

## 4. Write the composition

Follow the shape in `src/episodes/test-scene/TestScene.tsx`:

- `<ParchmentBackground />` and `<Vignette />` mount once, as direct children
  of the root `<AbsoluteFill>`, **outside** `<TransitionSeries>` — never
  inside a `<TransitionSeries.Sequence>`. This is what keeps the background
  locked across every scene.
- `<Audio src={staticFile("episodes/<episode-id>/voiceover.mp3")} />` once,
  also outside `<TransitionSeries>`, if the voiceover file exists yet.
- Every piece of scene art — backdrop, midground set piece, character, prop —
  is a `<SceneAsset>` with an explicit `from`/`to` pose (`x`, `y`, `width`,
  optional `height`/`rotation`, all percent of the 1920x1080 frame). Stack
  them in JSX order, back to front. Pick poses that serve the plot beat, not
  a stock default:
  - A large `width` (130+) on a 16:9 image overscans the frame like a
    backdrop; a small `width` (20-40) reads as a prop or character.
  - `anchorX`/`anchorY` set where in the asset's own box the position
    refers to — e.g. 50/100 for a standing character anchored at its feet.
  - `bob` for a gentle continuous walking sway; `animateFrames` if a move
    should finish early and hold rather than run the whole scene.
  - `edgeFade` gives a soft alpha falloff — reserve it for smaller,
    prop-like assets (or a deliberate iris/lens look). Don't stack it with
    `<Vignette>` on something that already covers the full frame; that
    reads as a double vignette.
- `<TextOverlay>` for date/place captions or quotes; wrap it in its own
  `<Sequence>` if it shouldn't be visible for the scene's full length.
- `<TransitionSeries.Transition presentation={fade()}
  timing={linearTiming({ durationInFrames: N })} />` between scenes that
  should cross-fade / match-cut; omit it for a hard cut.
- **Bridge object match-cuts**: not a special component — compose the
  outgoing and incoming art so the bridge object lines up in screen
  position/scale/crop, so the `fade()` reads as continuity.
- **Portal cold opens** (camera dives through the bridge object into another
  era): the one documented exception to always-slow easing. Use
  `easing={portalEasing}` on that `<SceneAsset>` with a steep `width` jump
  in `to` (e.g. `42 -> 260`), pair with a brief `<Flash>` before the cut, and
  keep the scene short. Only use this for that specific kind of cold open —
  every other scene stays on the default `documentaryEasing`.

Pull all colors/fonts from `src/config/style.ts` (`palette`, `type.serif`) —
never hardcode a color or font in a scene file. One warm accent color only,
used sparingly.

## 5. Register and render

Add the `<Composition>` to `src/Root.tsx` (id, component, `durationInFrames`
from `timeline.ts`, `fps` from `style.ts`, `1920x1080`). Then:

```
npx tsc --noEmit && npx eslint src
```

Render with:

```
npx remotion render <CompositionId> out/<name>.mp4
```

In this sandboxed environment there's no network egress to download Chrome
headless — prefix the render (and any `remotion still`) with:

```
REMOTION_BROWSER_EXECUTABLE=/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell
```

On the user's own machine this env var isn't needed.

## 6. Show, don't just tell

Render a still or two (or the full clip) at key beats and send it before
declaring the scene done — motion/pacing/style-rule adherence has to be
judged visually, not just by reading the prop values back.
