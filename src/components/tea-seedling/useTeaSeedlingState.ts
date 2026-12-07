"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { AMBIENT_ACTIONS, HYDRATION, SEEDLING_TIMING } from "./teaSeedling.config";
import type {
  InteractionSide,
  SeedlingAmbientAction,
  TeaSeedlingState,
} from "./teaSeedling.types";

const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);

const sleepingNow = () => {
  const hour = new Date().getHours();
  return hour >= 22 || hour < 6;
};

const restingState = (hydration: number): TeaSeedlingState => {
  if (sleepingNow()) return "sleeping";
  return hydration < HYDRATION.thirstyBelow ? "thirsty" : "idle";
};

export function useTeaSeedlingState({
  hydration,
  growthStage,
  onWaterRequest,
}: {
  hydration: number;
  growthStage: number;
  onWaterRequest: () => boolean | Promise<boolean>;
}) {
  const reducedMotion = Boolean(useReducedMotion());
  const [state, setState] = useState<TeaSeedlingState>(() => restingState(hydration));
  const [touchSide, setTouchSide] = useState<InteractionSide>("left");
  const [touchSpark, setTouchSpark] = useState(0);
  const [windTick, setWindTick] = useState(0);
  const [ambientAction, setAmbientAction] = useState<SeedlingAmbientAction>("rest");
  const [visible, setVisible] = useState(true);
  const [lowPerformance, setLowPerformance] = useState(false);
  const [wateringSequence, setWateringSequence] = useState(false);
  const mountedRef = useRef(true);
  const busyRef = useRef(false);
  const sequenceTimers = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const previousGrowthStage = useRef(growthStage);
  const pendingGrowth = useRef(false);

  const clearSequenceTimers = useCallback(() => {
    sequenceTimers.current.forEach((timer) => clearTimeout(timer));
    sequenceTimers.current.clear();
  }, []);

  const schedule = useCallback((callback: () => void, delay: number) => {
    const timer = setTimeout(() => {
      sequenceTimers.current.delete(timer);
      if (mountedRef.current) callback();
    }, delay);
    sequenceTimers.current.add(timer);
  }, []);

  useEffect(() => {
    const navigatorWithMemory = navigator as Navigator & { deviceMemory?: number };
    setLowPerformance(
      (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4)
      || (navigatorWithMemory.deviceMemory !== undefined && navigatorWithMemory.deviceMemory <= 4),
    );
    const handleVisibility = () => setVisible(!document.hidden);
    handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearSequenceTimers();
    };
  }, [clearSequenceTimers]);

  useEffect(() => {
    if (busyRef.current) return;
    setState(restingState(hydration));
  }, [hydration]);

  useEffect(() => {
    if (growthStage === previousGrowthStage.current) return;
    const grew = growthStage > previousGrowthStage.current;
    previousGrowthStage.current = growthStage;
    if (!grew) return;
    if (busyRef.current) {
      pendingGrowth.current = true;
      return;
    }
    busyRef.current = true;
    setState("growing");
    schedule(() => {
      busyRef.current = false;
      setState(restingState(hydration));
    }, reducedMotion ? 420 : 1250);
  }, [growthStage, hydration, reducedMotion, schedule]);

  useEffect(() => {
    if (!visible || reducedMotion) return;
    let timer: ReturnType<typeof setTimeout>;
    const queue = () => {
      timer = setTimeout(() => {
        if (!busyRef.current) setWindTick((value) => value + 1);
        queue();
      }, randomBetween(SEEDLING_TIMING.wind.min, SEEDLING_TIMING.wind.max));
    };
    queue();
    return () => clearTimeout(timer);
  }, [reducedMotion, visible]);

  useEffect(() => {
    if (!visible || reducedMotion) return;
    let timer: ReturnType<typeof setTimeout>;
    const queue = () => {
      timer = setTimeout(() => {
        if (!busyRef.current) {
          const next = AMBIENT_ACTIONS[Math.floor(Math.random() * AMBIENT_ACTIONS.length)];
          setAmbientAction(next);
          window.setTimeout(() => {
            if (mountedRef.current && !busyRef.current) setAmbientAction("rest");
          }, 1150);
        }
        queue();
      }, randomBetween(SEEDLING_TIMING.ambient.min, SEEDLING_TIMING.ambient.max));
    };
    queue();
    return () => clearTimeout(timer);
  }, [reducedMotion, visible]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!busyRef.current) setState(restingState(hydration));
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [hydration]);

  const touch = useCallback((side: InteractionSide) => {
    if (busyRef.current) return false;
    busyRef.current = true;
    setTouchSide(side);
    setTouchSpark((value) => value + 1);
    setState("touched");
    schedule(() => {
      busyRef.current = false;
      setState(restingState(hydration));
    }, reducedMotion ? 220 : SEEDLING_TIMING.touch);
    return true;
  }, [hydration, reducedMotion, schedule]);

  const water = useCallback(async () => {
    if (busyRef.current) return false;
    busyRef.current = true;
    const accepted = await onWaterRequest();
    if (!accepted || !mountedRef.current) {
      busyRef.current = false;
      return false;
    }

    clearSequenceTimers();
    setWateringSequence(true);
    setAmbientAction("rest");
    setState("noticed");
    const scale = reducedMotion ? 0.25 : 1;
    schedule(() => setState("watering"), SEEDLING_TIMING.watering.noticed * scale);
    schedule(() => setState("wet"), SEEDLING_TIMING.watering.pouringEnds * scale);
    schedule(() => setState("shaking"), SEEDLING_TIMING.watering.wetEnds * scale);
    schedule(() => setState(pendingGrowth.current ? "growing" : "happy"), SEEDLING_TIMING.watering.shakingEnds * scale);
    schedule(() => {
      pendingGrowth.current = false;
      busyRef.current = false;
      setWateringSequence(false);
      setState(restingState(HYDRATION.wateredValue));
    }, SEEDLING_TIMING.watering.sequenceEnds * scale);
    return true;
  }, [clearSequenceTimers, onWaterRequest, reducedMotion, schedule]);

  return {
    state,
    touchSide,
    touchSpark,
    windTick,
    ambientAction,
    reducedMotion,
    lowPerformance,
    wateringSequence,
    busy: !["idle", "thirsty", "sleeping"].includes(state),
    water,
    touch,
  };
}
