import type { HealthCheckinState } from "./health-checkin-store";

export function completeDailyWatering(
  current: HealthCheckinState,
  nextLevelPoints: number,
  completedAt: string,
): HealthCheckinState {
  if (current.dailyCheckedIn) {
    return current;
  }

  return {
    ...current,
    dailyCheckedIn: true,
    growthPoints: Math.min(current.growthPoints + 5, nextLevelPoints),
    hydration: 100,
    lastWateredAt: completedAt,
  };
}
