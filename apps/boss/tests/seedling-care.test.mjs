import test from "node:test";
import assert from "node:assert/strict";
import { completeDailyWatering } from "../lib/seedling-care.ts";

const initialState = {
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
  updatedAt: "2026-07-29T08:00:00.000Z",
};

test("完成浇水后只发放一次成长奖励", () => {
  const first = completeDailyWatering(initialState, 1600, "2026-07-29T09:00:00.000Z");
  const repeated = completeDailyWatering(first, 1600, "2026-07-29T09:01:00.000Z");

  assert.equal(first.dailyCheckedIn, true);
  assert.equal(first.growthPoints, 1255);
  assert.equal(first.hydration, 100);
  assert.equal(repeated.growthPoints, 1255);
  assert.equal(repeated.lastWateredAt, "2026-07-29T09:00:00.000Z");
});

test("成长奖励不会超过当前等级上限", () => {
  const almostFull = { ...initialState, growthPoints: 1598 };
  const completed = completeDailyWatering(almostFull, 1600, "2026-07-29T09:00:00.000Z");

  assert.equal(completed.growthPoints, 1600);
});
