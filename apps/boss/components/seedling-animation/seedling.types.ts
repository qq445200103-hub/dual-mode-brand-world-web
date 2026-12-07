export type SeedlingState =
  | "idle"
  | "noticed"
  | "touched"
  | "thirsty"
  | "watering"
  | "wet"
  | "shaking"
  | "happy"
  | "growing"
  | "sleeping";

export type SeedlingSide = "left" | "right";

export type IdleGesture =
  | "none"
  | "breeze-left"
  | "breeze-right"
  | "stretch"
  | "gather";

export interface SeedlingAnimationController {
  state: SeedlingState;
  side: SeedlingSide | null;
  idleGesture: IdleGesture;
  isBusy: boolean;
  touch: (side: SeedlingSide) => void;
  water: () => Promise<boolean>;
}

export interface SeedlingArtworkAdapterProps {
  state: SeedlingState;
  side: SeedlingSide | null;
  idleGesture: IdleGesture;
  reducedMotion: boolean;
}
