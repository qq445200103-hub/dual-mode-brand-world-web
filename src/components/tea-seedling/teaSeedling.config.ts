import { TeaSeedlingSvg } from "./TeaSeedlingSvg";
import type { CropVisualDefinition, SeedlingAmbientAction } from "./teaSeedling.types";

export const SEEDLING_TIMING = {
  breathe: 4.4,
  touch: 820,
  watering: {
    noticed: 300,
    pouringEnds: 2200,
    wetEnds: 2520,
    shakingEnds: 3140,
    sequenceEnds: 3900,
  },
  wind: { min: 5000, max: 10000 },
  ambient: { min: 8000, max: 18000 },
} as const;

export const HYDRATION = {
  thirstyBelow: 35,
  wateredValue: 100,
  initialValue: 62,
  decayPerHour: 1.5,
} as const;

export const AMBIENT_ACTIONS: SeedlingAmbientAction[] = [
  "open",
  "left-flutter",
  "right-flutter",
  "stretch",
  "fold",
  "sunward",
];

export const TEA_SEEDLING_CROP: CropVisualDefinition = {
  id: "tea-seedling",
  name: "小茶苗",
  ariaLabel: "一株没有五官、由左右两片嫩叶和中间嫩芽组成的小茶苗",
  Artwork: TeaSeedlingSvg,
};
