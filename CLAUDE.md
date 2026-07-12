# Video Production — Remotion project

Cinematic, documentary-style YouTube episodes (~6 min) built with
[Remotion](https://remotion.dev). Voiceover is the spine; every visual is
timed against it. Style reference: Ken Burns documentaries, not YouTube
ads — see [Style rules](#style-rules) below before building anything.

## Project structure

```
src/
  Root.tsx                    Registers every episode as a <Composition>
  index.ts                    Remotion entry point (registerRoot) — don't touch
  index.css                   Global CSS reset

  config/
    style.ts                  Design tokens: palette, serif font stack,
                               documentaryEasing, portalEasing, fps. Import
                               from here — never hardcode a color or font
                               in a scene.

  lib/
    timing.ts                 secondsToFrames() and layOutCrossfadeScenes():
                               turns voiceover timestamps into frame numbers.

  components/                 Reusable, episode-agnostic building blocks
    ParchmentBackground.tsx    The locked page every scene sits on —
                                 mount once per episode, never per scene
    SceneAsset.tsx               The one layer primitive: full x/y/width/
                                 height/rotation control (static or
                                 animated) for midground art, characters,
                                 and props alike
    TextOverlay.tsx             Date/place captions ("slug") and quotes
    Vignette.tsx                 Warm edge-darkening — mount once per
                                 episode, alongside ParchmentBackground
    Flash.tsx                    Brief light pulse — the "portal" hook only

  episodes/
    test-scene/                One folder per episode/composition
      TestScene.tsx             The composition: assembles scenes with
                                 <TransitionSeries>
      timeline.ts                Scene cues (startSeconds) + derived
                                 durationInFrames

public/
  textures/
    parchment.png                The base page texture, shared by every
                                  episode via <ParchmentBackground>
  episodes/
    test-scene/                 Images (and eventually voiceover.mp3) for
                                 this episode, referenced via staticFile()
```

Each **episode** = one folder under `src/episodes/<episode-id>/` with a
composition component + a `timeline.ts`, plus a matching
`public/episodes/<episode-id>/` folder for its images and voiceover MP3.
Clara (the narrator) isn't episode-specific — once you provide her PNGs,
put them in `public/clara/`; she's placed with the same `<SceneAsset>`
every other character uses.

## Scene architecture: locked background, animated midground/foreground

Every episode composition has the same three-layer shape:

```tsx
<AbsoluteFill>
  <ParchmentBackground />   {/* locked background — mounted once, outside TransitionSeries */}
  <TransitionSeries>       {/* midground + foreground content, cut into scenes */}
    ...
  </TransitionSeries>
  <Vignette />              {/* also mounted once, outside TransitionSeries */}
</AbsoluteFill>
```

`ParchmentBackground` and `Vignette` sit *outside* the `<TransitionSeries>`,
as direct children of the root `<AbsoluteFill>`. That's what makes the
background "locked": it's a single persistent layer that's mounted once
for the whole episode and never re-mounted, re-faded, or swapped when
scenes transition — only the midground/foreground content inside
`<TransitionSeries>` cuts between scenes. Don't put either of them inside
a `<TransitionSeries.Sequence>`.

Everything else in a scene — background art, set pieces, characters,
props — is a `<SceneAsset>`: one primitive with full, explicit control
over position, size, and rotation. There's no implicit full-bleed
"cover" mode and no bordered photo frame; every asset is placed by
number:

```tsx
<SceneAsset
  src={staticFile("episodes/<episode-id>/some-art.png")}
  durationInFrames={scene.durationInFrames}
  from={{ x: 50, y: 46, width: 42, rotation: -3 }}   // starting pose
  to={{ x: 50, y: 46, width: 260, rotation: -3 }}     // ending pose (omit for a static asset)
  animateFrames={70}       // optional: move takes 70f, then holds at `to` (defaults to the full duration)
  anchorX={50} anchorY={100} // where in the asset's own box (x, y) refers to — e.g. 50/100 for a standing character's feet
  edgeFade                 // optional soft alpha falloff so rectangular art blends into the parchment
  bob={{ amplitudePx: 4, periodFrames: 40 }} // optional continuous sine bob, e.g. a "walking" character
  fadeInFrames={0} fadeOutFrames={0}
/>
```

`x`/`y`/`width`/`height` are all percent of the 1920x1080 frame — pick
whatever numbers place and scale the asset the way you want. A large
`width` (e.g. 130+) on a 16:9 source image overscans the frame like a
background; a small `width` (e.g. 20-40) reads as a prop or character.
There's no separate "background art" component — the era backdrop, the
bridge object, and a character are all just `<SceneAsset>` with
different poses, stacked by JSX order (earlier = further back).

## Style rules

Defined in `src/config/style.ts` — always pull from here, don't invent
new colors/fonts per scene.

- **Every episode builds on a light, vintage-parchment page, locked for
  the whole episode.** `<ParchmentBackground>` (and `<Vignette>`) mount
  once, outside `<TransitionSeries>` — see
  [Scene architecture](#scene-architecture-locked-background-animated-midgroundforeground).
  Scene art is not boxed in a frame; it's a `<SceneAsset>` placed and
  scaled directly on the page, like a cut-out on a scrapbook page, not a
  photograph in a border.
- **Palette**: muted and warm-neutral (`palette.ink`, `.slate`, `.dusk`,
  `.paper`). `palette.paper` (parchment) is the base every scene sits on;
  `palette.ink` is the dark text/linework color on top of it. Exactly
  **one** warm accent color (`palette.accent`, a brass/amber) — use it
  sparingly, for the one thing per scene that should draw the eye (a
  caption's rule line, a lantern glow, a detail).
- **Typography**: serif only (`type.serif`). No sans-serif, no display
  fonts — this should read like a documentary title card, not a lower
  third.
- **Animation**: slow and deliberate. Always ease with
  `documentaryEasing` (a slow ease-in-out), never linear or springy/
  bouncy easing. Ken Burns zooms/pans should be barely-there over many
  seconds, not a snap-zoom.
  - **The one documented exception**: a "portal" cold open, where the
    camera dives through the bridge object into another era, should feel
    fast — use `portalEasing` on that `<SceneAsset>`'s `easing` prop with
    a steep `width` jump in its `to` pose (e.g. `42 -> 260`), pair it
    with a brief `<Flash>` right before the cut, and keep the scene's own
    `durationInFrames` short. This is specific to that one moment; every
    other scene stays on `documentaryEasing`.
- **Motion is simple**: characters are flat cut-out PNGs that slide,
  bob, and fade — no rigging, no per-limb animation.
- **Avoid double vignettes.** `edgeFade` on a `<SceneAsset>` and the
  episode-level `<Vignette>` both darken toward the edges — stacking
  both on an asset that already covers the full frame reads as too
  heavy. Reserve `edgeFade` for smaller prop-like assets (it can even be
  a deliberate iris/lens look, like the portal hook's zoomed-in key);
  let full-frame backdrops rely on `<Vignette>` alone.

## Building a new episode from assets

1. **Make the folders.**
   ```
   src/episodes/<episode-id>/{<EpisodeName>.tsx,timeline.ts}
   public/episodes/<episode-id>/   ← drop character PNGs, background
                                      images, and voiceover.mp3 here
   ```

2. **Write `timeline.ts`.** Listen to the voiceover and note, in
   seconds, when each scene should visually begin (this is the moment
   narration reaches that beat, or, for a cold open, `0`). See
   [Syncing to voiceover timestamps](#syncing-scenes-to-voiceover-timestamps).

3. **Write the composition.** Copy the shape of
   `src/episodes/test-scene/TestScene.tsx`:
   - Wrap everything in `<AbsoluteFill>` with `<ParchmentBackground />`
     and `<Vignette />` as direct children, outside the
     `<TransitionSeries>` (see
     [Scene architecture](#scene-architecture-locked-background-animated-midgroundforeground)).
   - Add `<Audio src={staticFile("episodes/<episode-id>/voiceover.mp3")} />`
     once, at the top, **outside** the `<TransitionSeries>` — the VO plays
     continuously for the whole episode; only the visuals are cut into
     scenes.
   - Each scene is a `<TransitionSeries.Sequence durationInFrames={...}>`
     containing one or more `<SceneAsset>` layers (background art,
     characters, props — stacked in JSX order, back to front) plus an
     optional `<TextOverlay>` (wrap it in its own `<Sequence>` if it
     shouldn't be visible for the scene's full length — see the test
     scene's caption for the pattern).
   - Put a `<TransitionSeries.Transition presentation={fade()}
     timing={linearTiming({ durationInFrames: N })} />` between scenes
     that should cross-fade / match-cut. For a hard cut, omit the
     `Transition` entirely — sequences just abut.

4. **Bridge object match-cuts.** A "match cut" isn't a special
   component — it's a `fade()` transition where the outgoing and
   incoming frames both feature the bridge object in the same screen
   position/scale/crop, so the cross-fade reads as continuity rather
   than a dissolve. Compose the two source images (or crop the Ken Burns
   framing) so the object lines up before you reach for any fancier
   transition.

5. **Register it in `Root.tsx`.**
   ```tsx
   <Composition
     id="<EpisodeName>"
     component={<EpisodeName>}
     durationInFrames={totalDurationInFrames}  // from timeline.ts
     fps={fps}
     width={1920}
     height={1080}
   />
   ```

6. **Preview and render** — see below.

## Syncing scenes to voiceover timestamps

`src/lib/timing.ts` has two helpers:

- `secondsToFrames(seconds, fps)` — trivial conversion.
- `layOutCrossfadeScenes(cues, fps, totalDurationSeconds, transitionFramesBetween)` —
  the important one. Give it your scenes as plain timestamps:

  ```ts
  const cues = [
    { id: "hook", startSeconds: 0 },
    { id: "arrival", startSeconds: 8 },
    { id: "reveal", startSeconds: 41 },
  ] as const;

  export const scenes = layOutCrossfadeScenes(cues, fps, TOTAL_SECONDS, [
    TRANSITION_FRAMES, // between "hook" and "arrival"
    TRANSITION_FRAMES, // between "arrival" and "reveal"
  ]);
  ```

  It hands back each cue plus a `durationInFrames`, already padded so
  that when you feed those durations straight into
  `<TransitionSeries.Sequence>`, the *visual* arrival of each scene
  still lands on the timestamp you specified — `<TransitionSeries>`
  cross-fades "eat" frames from the tail of one scene and the head of
  the next, so a naive `next.start - this.start` would make later
  scenes arrive early. This function does that math for you. Use `0` in
  `transitionFramesBetween` for a hard cut between two scenes.

**Workflow in practice:** open the voiceover MP3 in any audio tool (or
scrub it in Remotion Studio once it's wired up as the episode's
`<Audio>` track), find the second each new scene should take over, and
update the `startSeconds` in `timeline.ts`. Nothing else needs to
change — durations recompute automatically.

Within a scene, sub-beats (a caption appearing, a character stepping
in) are just nested `<Sequence from={secondsToFrames(x, fps)}>` /
delay-until-frame logic local to that scene — see how `TestScene.tsx`
delays the caption's fade-out relative to its own transition.

## Rendering an MP4

Preview while building:
```
npm run dev
```
Opens Remotion Studio, where you can scrub frame-by-frame and hear the
voiceover in sync with the visuals.

Render a composition to MP4:
```
npx remotion render <CompositionId> out/<name>.mp4
```
e.g. `npx remotion render TestScene out/test-scene.mp4`.

> **This sandboxed environment has no network egress to
> `remotion.media`**, which is where Remotion normally downloads its
> headless Chrome on first render. A Chromium build is pre-installed
> here instead; `remotion.config.ts` picks it up automatically via the
> `REMOTION_BROWSER_EXECUTABLE` env var:
> ```
> REMOTION_BROWSER_EXECUTABLE=/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell \
>   npx remotion render <CompositionId> out/<name>.mp4
> ```
> On your own machine this env var isn't needed — a normal `npx remotion
> render` will download Chrome Headless Shell itself the first time.

## The test scene

`TestScene` (`src/episodes/test-scene/`) is a 15-second proof of concept
exercising every piece of the pipeline: a locked parchment background
and vignette that never change, a fast "portal" hook — an extreme
close-up on a bridge object (a brass key) as a midground `<SceneAsset>`,
a "Newburyport, 1795" caption fading in, then the camera diving hard
into the key (`portalEasing` + `<Flash>`) and arriving in another era by
~2.5s — followed by a second scene, back at the channel's normal
unhurried pace, where a midground backdrop settles and a foreground
character `<SceneAsset>` slides in and bobs. All three images in
`public/episodes/test-scene/` are **placeholders** generated to test
layout and motion, not final art — swap them for real assets (and add
`voiceover.mp3` + real timestamps) once the motion/pacing reads right.

Not every episode needs the fast dive-in — it's the right call for a
cold open built specifically around "the viewer travels through the
object into a different era." An episode that opens on the object
without that time-jump framing should stay on the normal
`documentaryEasing` pace.
