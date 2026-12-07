"use client";

import { useCallback, useEffect, useState } from "react";
import { SeedlingPet } from "@/components/seedling-animation/SeedlingPet";
import { useSeedlingState } from "@/components/seedling-animation/use-seedling-state";
import {
  defaultHealthCheckinState,
  readHealthCheckinState,
  writeHealthCheckinState,
} from "@/lib/health-checkin-store";
import { completeDailyWatering } from "@/lib/seedling-care";
import { GreetingHero } from "./greeting-hero";
import { GrowthScoreCard } from "./growth-score-card";

interface AnimatedGrowthHeroProps {
  companionName: string;
  message: string;
  value: number;
  state: string;
  level: number;
  stage: string;
  growthPoints: number;
  nextLevelPoints: number;
}

export function AnimatedGrowthHero({
  companionName,
  message,
  value,
  state,
  level,
  stage,
  growthPoints,
  nextLevelPoints,
}: AnimatedGrowthHeroProps) {
  const controller = useSeedlingState();
  const [healthState, setHealthState] = useState(() => ({
    ...defaultHealthCheckinState,
    growthPoints,
  }));

  useEffect(() => {
    setHealthState(readHealthCheckinState());
  }, []);

  const handleWater = useCallback(async () => {
    if (controller.isBusy) {
      return;
    }

    const completed = await controller.water();
    if (!completed) {
      return;
    }

    const completedAt = new Date().toISOString();
    const next = writeHealthCheckinState((current) => (
      completeDailyWatering(current, nextLevelPoints, completedAt)
    ));
    setHealthState(next);
  }, [controller, nextLevelPoints]);

  return (
    <GreetingHero
      companionName={companionName}
      message={message}
      hydration={healthState.hydration}
      seedling={(
        <SeedlingPet
          controller={controller}
          showGrowthReward={!healthState.dailyCheckedIn}
          hydration={healthState.hydration}
        />
      )}
      scoreCard={(
        <GrowthScoreCard
          value={value}
          state={state}
          level={level}
          stage={stage}
          growthPoints={healthState.growthPoints}
          nextLevelPoints={nextLevelPoints}
          checkedIn={healthState.dailyCheckedIn}
          watering={controller.isBusy}
          onWater={handleWater}
        />
      )}
    />
  );
}
