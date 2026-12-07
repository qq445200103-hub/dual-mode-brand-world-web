export const HEALTH_CHECKIN_STORAGE_KEY = "xiaochaling.health-checkin.v1";
export const HEALTH_CHECKIN_EVENT = "xiaochaling:health-checkin-change";

export type HealthTaskId = "warm-water" | "short-walk" | "first-tea" | "early-sleep";

export interface HealthCheckinState {
  dailyCheckedIn: boolean;
  taskCompletion: Record<HealthTaskId, boolean>;
  growthPoints: number;
  hydration: number;
  lastWateredAt: string | null;
  updatedAt: string;
}

export const defaultHealthCheckinState: HealthCheckinState = {
  dailyCheckedIn: false,
  taskCompletion: {
    "warm-water": true,
    "short-walk": true,
    "first-tea": true,
    "early-sleep": false,
  },
  growthPoints: 1250,
  hydration: 82,
  lastWateredAt: null,
  updatedAt: "2026-07-28T08:00:00.000Z",
};

function boundedNumber(value: unknown, fallback: number, min: number, max: number) {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback;
}

function normalizeState(value: Partial<HealthCheckinState> | null): HealthCheckinState {
  return {
    dailyCheckedIn:
      typeof value?.dailyCheckedIn === "boolean"
        ? value.dailyCheckedIn
        : defaultHealthCheckinState.dailyCheckedIn,
    taskCompletion: {
      ...defaultHealthCheckinState.taskCompletion,
      ...(value?.taskCompletion ?? {}),
    },
    growthPoints: boundedNumber(
      value?.growthPoints,
      defaultHealthCheckinState.growthPoints,
      0,
      100_000,
    ),
    hydration: boundedNumber(value?.hydration, defaultHealthCheckinState.hydration, 0, 100),
    lastWateredAt:
      typeof value?.lastWateredAt === "string" ? value.lastWateredAt : null,
    updatedAt:
      typeof value?.updatedAt === "string" ? value.updatedAt : defaultHealthCheckinState.updatedAt,
  };
}

export function readHealthCheckinState(): HealthCheckinState {
  if (typeof window === "undefined") {
    return defaultHealthCheckinState;
  }

  try {
    const storedValue = window.localStorage.getItem(HEALTH_CHECKIN_STORAGE_KEY);
    return storedValue ? normalizeState(JSON.parse(storedValue)) : defaultHealthCheckinState;
  } catch {
    return defaultHealthCheckinState;
  }
}

export function writeHealthCheckinState(
  update:
    | Partial<HealthCheckinState>
    | ((current: HealthCheckinState) => Partial<HealthCheckinState>),
): HealthCheckinState {
  const current = readHealthCheckinState();
  const patch = typeof update === "function" ? update(current) : update;
  const next = normalizeState({
    ...current,
    ...patch,
    taskCompletion: patch.taskCompletion
      ? { ...current.taskCompletion, ...patch.taskCompletion }
      : current.taskCompletion,
    updatedAt: new Date().toISOString(),
  });

  if (typeof window !== "undefined") {
    window.localStorage.setItem(HEALTH_CHECKIN_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent<HealthCheckinState>(HEALTH_CHECKIN_EVENT, { detail: next }));
  }

  return next;
}
