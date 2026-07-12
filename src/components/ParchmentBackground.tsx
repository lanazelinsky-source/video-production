import { AbsoluteFill, Img, staticFile } from "remotion";

/**
 * The page every scene is built on. Put this at the base of every scene,
 * behind a `PhotoPlate`, so captions and photo margins read as sitting on
 * a vintage parchment page rather than floating on black.
 */
export const ParchmentBackground: React.FC = () => (
  <AbsoluteFill>
    <Img src={staticFile("textures/parchment.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </AbsoluteFill>
);
