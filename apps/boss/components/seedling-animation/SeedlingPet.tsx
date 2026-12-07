"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState, type PointerEvent } from "react";
import { ExistingSeedlingAdapter } from "./ExistingSeedlingAdapter";
import { WaterEffects } from "./WaterEffects";
import { WateringCan } from "./WateringCan";
import type { SeedlingAnimationController, SeedlingSide } from "./seedling.types";
import styles from "./seedling.module.css";

interface SeedlingPetProps {
  controller: SeedlingAnimationController;
  showGrowthReward: boolean;
  hydration: number;
}

export function SeedlingPet({ controller, showGrowthReward, hydration }: SeedlingPetProps) {
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = Boolean(prefersReducedMotion);
  const [sleeping, setSleeping] = useState(false);

  useEffect(() => {
    const updateSleepingState = () => {
      const hour = new Date().getHours();
      setSleeping(hour >= 23 || hour < 6);
    };
    updateSleepingState();
    const timer = window.setInterval(updateSleepingState, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const passiveState: SeedlingAnimationController["state"] = hydration < 35
    ? "thirsty"
    : sleeping
      ? "sleeping"
      : "idle";
  const visibleState = controller.state === "idle" ? passiveState : controller.state;

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (controller.isBusy) {
      return;
    }
    const bounds = event.currentTarget.getBoundingClientRect();
    const side: SeedlingSide = event.clientX < bounds.left + bounds.width / 2 ? "left" : "right";
    controller.touch(side);
  };

  return (
    <div
      className={styles.seedlingPet}
      data-state={visibleState}
      data-side={controller.side ?? "none"}
    >
      <span className={styles.groundShadow} aria-hidden="true" />
      <button
        className={styles.artworkButton}
        type="button"
        aria-label="轻触茶苗"
        onPointerDown={handlePointerDown}
        onClick={(event) => {
          if (event.detail === 0) controller.touch("right");
        }}
        disabled={controller.state === "watering"}
      >
        <ExistingSeedlingAdapter
          state={visibleState}
          side={controller.side}
          idleGesture={controller.idleGesture}
          reducedMotion={reducedMotion}
        />
      </button>
      <AnimatePresence>
        {controller.state === "touched" ? (
          <motion.span
            className={`${styles.touchSpark} ${
              controller.side === "left" ? styles.touchSparkLeft : styles.touchSparkRight
            }`}
            initial={{ opacity: 0, scale: 0.5, y: 2 }}
            animate={reducedMotion
              ? { opacity: 0.85, scale: 1 }
              : { opacity: [0, 1, 0], scale: [0.5, 1.2, 0.8], y: [2, -5, -12] }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.12 : 0.72 }}
            aria-hidden="true"
          />
        ) : null}
      </AnimatePresence>
      <WateringCan state={controller.state} reducedMotion={reducedMotion} />
      <WaterEffects
        state={controller.state}
        showGrowthReward={showGrowthReward}
        reducedMotion={reducedMotion}
      />
      <span className={styles.srStatus} aria-live="polite">
        {controller.state === "watering"
          ? "正在给茶苗浇水"
          : controller.state === "happy"
            ? "浇水完成，茶苗很开心"
            : ""}
      </span>
    </div>
  );
}
