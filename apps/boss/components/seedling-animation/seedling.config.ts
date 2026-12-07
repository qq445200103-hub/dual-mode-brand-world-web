export const seedlingAnimationConfig = {
  watering: {
    noticed: 280,
    pouring: 1_900,
    wet: 260,
    shaking: 580,
    happy: 560,
    growing: 160,
  },
  touchDuration: 800,
  idleGesture: {
    minDelay: 6_000,
    maxDelay: 14_000,
    duration: 1_050,
  },
  waterDroplets: 6,
  leafBeads: 4,
} as const;

export const idleGestures = [
  "breeze-left",
  "breeze-right",
  "stretch",
  "gather",
] as const;
