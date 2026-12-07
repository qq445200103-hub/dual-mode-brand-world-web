"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { idleGestures, seedlingAnimationConfig } from "./seedling.config";
import type {
  IdleGesture,
  SeedlingAnimationController,
  SeedlingSide,
  SeedlingState,
} from "./seedling.types";

type PendingDelay = {
  id: ReturnType<typeof setTimeout>;
  resolve: (completed: boolean) => void;
};

function randomBetween(min: number, max: number) {
  return Math.round(min + Math.random() * (max - min));
}

export function useSeedlingState(): SeedlingAnimationController {
  const [state, setState] = useState<SeedlingState>("idle");
  const [side, setSide] = useState<SeedlingSide | null>(null);
  const [idleGesture, setIdleGesture] = useState<IdleGesture>("none");
  const [isBusy, setIsBusy] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const mountedRef = useRef(true);
  const busyRef = useRef(false);
  const pendingDelaysRef = useRef(new Set<PendingDelay>());

  const wait = useCallback((duration: number) => (
    new Promise<boolean>((resolve) => {
      const pending: PendingDelay = {
        id: setTimeout(() => {
          pendingDelaysRef.current.delete(pending);
          resolve(mountedRef.current);
        }, duration),
        resolve,
      };
      pendingDelaysRef.current.add(pending);
    })
  ), []);

  useEffect(() => {
    mountedRef.current = true;
    const pendingDelays = pendingDelaysRef.current;
    const handleVisibility = () => {
      const visible = !document.hidden;
      setPageVisible(visible);
      if (!visible) setIdleGesture("none");
    };
    handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      mountedRef.current = false;
      busyRef.current = false;
      document.removeEventListener("visibilitychange", handleVisibility);
      pendingDelays.forEach((pending) => {
        clearTimeout(pending.id);
        pending.resolve(false);
      });
      pendingDelays.clear();
    };
  }, []);

  useEffect(() => {
    if (!pageVisible || state !== "idle") {
      return;
    }

    const { minDelay, maxDelay, duration } = seedlingAnimationConfig.idleGesture;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      timer = setTimeout(() => {
        const nextGesture = idleGestures[Math.floor(Math.random() * idleGestures.length)];
        setIdleGesture(nextGesture);
        timer = setTimeout(() => {
          setIdleGesture("none");
          schedule();
        }, duration);
      }, randomBetween(minDelay, maxDelay));
    };
    schedule();

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [pageVisible, state]);

  const touch = useCallback((nextSide: SeedlingSide) => {
    if (busyRef.current || !mountedRef.current) {
      return;
    }

    busyRef.current = true;
    setIsBusy(true);
    setSide(nextSide);
    setIdleGesture("none");
    setState("touched");

    void wait(seedlingAnimationConfig.touchDuration).then((completed) => {
      busyRef.current = false;
      if (!completed) {
        return;
      }
      setState("idle");
      setSide(null);
      setIsBusy(false);
    });
  }, [wait]);

  const water = useCallback(async () => {
    if (busyRef.current || !mountedRef.current) {
      return false;
    }

    busyRef.current = true;
    setIsBusy(true);
    setIdleGesture("none");
    setSide("right");

    const advance = async (nextState: SeedlingState, duration: number) => {
      if (!mountedRef.current) {
        return false;
      }
      setState(nextState);
      return wait(duration);
    };

    const { noticed, pouring, wet, shaking, happy, growing } = seedlingAnimationConfig.watering;
    let completed = await advance("noticed", noticed);
    if (completed) completed = await advance("watering", pouring);
    if (completed) completed = await advance("wet", wet);
    if (completed) completed = await advance("shaking", shaking);
    if (completed) {
      navigator.vibrate?.(20);
      completed = await advance("happy", happy);
    }
    if (completed) completed = await advance("growing", growing);

    busyRef.current = false;
    if (mountedRef.current) {
      setState("idle");
      setSide(null);
      setIsBusy(false);
    }
    return completed;
  }, [wait]);

  return { state, side, idleGesture, isBusy, touch, water };
}
