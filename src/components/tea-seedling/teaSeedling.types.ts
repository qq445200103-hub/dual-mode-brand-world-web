import type { ComponentType } from "react";

export type TeaSeedlingState =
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

export type InteractionSide = "left" | "right";

export type SeedlingAmbientAction =
  | "rest"
  | "open"
  | "left-flutter"
  | "right-flutter"
  | "stretch"
  | "fold"
  | "sunward";

export interface CropArtworkProps {
  state: TeaSeedlingState;
  touchSide: InteractionSide;
  windTick: number;
  ambientAction: SeedlingAmbientAction;
  growthStage: number;
  reducedMotion: boolean;
}

export interface CropVisualDefinition {
  id: string;
  name: string;
  ariaLabel: string;
  Artwork: ComponentType<CropArtworkProps>;
}

export interface TeaSeedlingPetProps {
  crop?: CropVisualDefinition;
  hydration: number;
  growthValue: number;
  growthStage: number;
  waterUnits: number;
  waterReward?: number;
  muted: boolean;
  onWaterRequest: () => boolean | Promise<boolean>;
  onMutedChange: (muted: boolean) => void;
  className?: string;
}

export type SeedlingSoundCue = "notice" | "water" | "shake" | "reward";
