import { palette } from "../config/style";

export type PhotoPlateProps = {
  children: React.ReactNode;
  /** Percent inset from each edge of the frame. */
  inset?: { top: number; sides: number; bottom: number };
};

/**
 * Frames scene art as a photograph laid on the parchment page: an inset,
 * bordered rectangle with a soft shadow. Put a `KenBurns` (and optionally
 * `Vignette`, `CharacterCutout`) inside it — their percent-based
 * positioning will resolve against this plate, not the full frame.
 */
export const PhotoPlate: React.FC<PhotoPlateProps> = ({
  children,
  inset = { top: 7, sides: 9, bottom: 19 },
}) => {
  return (
    <div
      style={{
        position: "absolute",
        top: `${inset.top}%`,
        left: `${inset.sides}%`,
        right: `${inset.sides}%`,
        bottom: `${inset.bottom}%`,
        overflow: "hidden",
        boxShadow: `0 18px 60px rgba(30, 22, 10, 0.35), 0 0 0 1px ${palette.slate}`,
        border: `10px solid ${palette.paper}`,
        outline: `1px solid rgba(58, 42, 20, 0.25)`,
      }}
    >
      {children}
    </div>
  );
};
