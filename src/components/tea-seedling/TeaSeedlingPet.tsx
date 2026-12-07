"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef } from "react";
import { TEA_SEEDLING_CROP } from "./teaSeedling.config";
import { TeaSeedlingControls } from "./TeaSeedlingControls";
import type { InteractionSide, TeaSeedlingPetProps, TeaSeedlingState } from "./teaSeedling.types";
import { useTeaSeedlingSound } from "./useTeaSeedlingSound";
import { useTeaSeedlingState } from "./useTeaSeedlingState";
import { WaterDrops } from "./WaterDrops";
import { WateringCan } from "./WateringCan";
import styles from "./teaSeedling.module.css";

const statusCopy: Record<TeaSeedlingState, string> = {
  idle: "今天的叶子轻轻舒展开了。",
  noticed: "它听见水壶靠近了。",
  touched: "叶片轻轻回应了你的触碰。",
  thirsty: "土壤有一点干，该浇水啦。",
  watering: "细细的水正落在叶片和土壤上。",
  wet: "叶片上停着几颗清亮水珠。",
  shaking: "它正轻轻抖掉身上的水珠。",
  happy: "喝饱水，小茶苗精神起来了。",
  growing: "今天的小茶苗又长大了一点。",
  sleeping: "两片叶子合拢，正在慢慢休息。",
};

const wateringSequenceStates: TeaSeedlingState[] = [
  "noticed",
  "watering",
  "wet",
  "shaking",
  "happy",
];

export function TeaSeedlingPet({
  crop = TEA_SEEDLING_CROP,
  hydration,
  growthValue,
  growthStage,
  waterUnits,
  waterReward = 5,
  muted,
  onWaterRequest,
  onMutedChange,
  className,
}: TeaSeedlingPetProps) {
  const machine = useTeaSeedlingState({ hydration, growthStage, onWaterRequest });
  const { play, unlock } = useTeaSeedlingSound(muted);
  const previousState = useRef<TeaSeedlingState>(machine.state);
  const { Artwork } = crop;
  const particleBudget = machine.reducedMotion ? 2 : machine.lowPerformance ? 4 : 6;
  const wateringSequence = wateringSequenceStates.includes(machine.state);

  useEffect(() => {
    if (previousState.current === machine.state) return;
    previousState.current = machine.state;
    if (machine.state === "noticed") play("notice");
    if (machine.state === "watering") play("water");
    if (machine.state === "shaking") play("shake");
    if (machine.state === "happy" || machine.state === "growing") {
      play("reward");
      navigator.vibrate?.(20);
    }
  }, [machine.state, play]);

  const stateDetails = useMemo(
    () => `${crop.name}，${statusCopy[machine.state]} 当前成长值 ${growthValue}，水润度 ${Math.round(hydration)}%。`,
    [crop.name, growthValue, hydration, machine.state],
  );

  const touch = (clientX: number, target: HTMLButtonElement) => {
    const bounds = target.getBoundingClientRect();
    const side: InteractionSide = clientX - bounds.left < bounds.width / 2 ? "left" : "right";
    machine.touch(side);
  };

  const water = () => {
    unlock();
    void machine.water();
  };

  return (
    <section className={`${styles.pet} ${className ?? ""}`} data-seedling-state={machine.state}>
      <div className={styles.stage}>
        <button
          type="button"
          className={styles.touchTarget}
          onPointerUp={(event) => touch(event.clientX, event.currentTarget)}
          aria-label={`轻触${crop.name}。${stateDetails}`}
          disabled={machine.busy}
        >
          <Artwork
            state={machine.state}
            touchSide={machine.touchSide}
            windTick={machine.windTick}
            ambientAction={machine.ambientAction}
            growthStage={growthStage}
            reducedMotion={machine.reducedMotion}
          />
        </button>

        <AnimatePresence>
          {wateringSequence && (
            <motion.div
              key="watering-can"
              className={styles.wateringLayer}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <WateringCan reducedMotion={machine.reducedMotion} />
            </motion.div>
          )}
        </AnimatePresence>

        <WaterDrops
          state={machine.state}
          particleBudget={particleBudget}
          reducedMotion={machine.reducedMotion}
        />

        <AnimatePresence>
          {machine.state === "touched" && (
            <motion.svg
              key={machine.touchSpark}
              className={`${styles.touchSpark} ${machine.touchSide === "left" ? styles.touchSparkLeft : styles.touchSparkRight}`}
              viewBox="0 0 24 24"
              initial={{ opacity: 0, scale: 0.35, y: 6, rotate: -18 }}
              animate={{ opacity: [0, 0.82, 0], scale: [0.35, 1, 0.7], y: [6, -6, -17], rotate: [-18, 8, 19] }}
              exit={{ opacity: 0 }}
              transition={{ duration: machine.reducedMotion ? 0.12 : 0.72 }}
              aria-hidden="true"
            >
              <path d="M4 13C8 4 17 4 20 6c-2 8-9 12-16 7Z" fill="rgba(208,233,139,.9)" />
              <path d="M6 13c4-3 8-5 12-6" fill="none" stroke="rgba(255,255,231,.8)" strokeWidth="1.2" />
            </motion.svg>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {(machine.state === "happy" || machine.state === "growing") && (
            <>
              <motion.span
                className={styles.successHalo}
                initial={{ opacity: 0, scale: 0.65 }}
                animate={{ opacity: [0, 0.55, 0], scale: [0.65, 1.2, 1.45] }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={{ duration: machine.reducedMotion ? 0.18 : 0.82 }}
                aria-hidden="true"
              />
              {machine.wateringSequence && (
                <motion.svg
                  className={styles.heart}
                  viewBox="0 0 28 28"
                  initial={{ opacity: 0, scale: 0.25, y: 7 }}
                  animate={{ opacity: [0, 1, 0], scale: [0.25, 1, 0.82], y: [7, -7, -27] }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  transition={{ duration: machine.reducedMotion ? 0.2 : 0.86, ease: "easeOut" }}
                  aria-hidden="true"
                >
                  <path d="M14 24C10 20 3 16 3 9.8 3 6 5.6 3.5 9 3.5c2.1 0 4 1.2 5 3 1-1.8 2.9-3 5-3 3.4 0 6 2.5 6 6.3C25 16 18 20 14 24Z" fill="#d58c71" />
                </motion.svg>
              )}
              <motion.span
                className={styles.growthBadge}
                initial={{ opacity: 0, scale: 0.78, y: 8 }}
                animate={{ opacity: [0, 1, 1, 0], scale: [0.78, 1, 1, 0.96], y: [8, 0, -3, -14] }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={{ duration: machine.reducedMotion ? 0.25 : 0.92 }}
                role="status"
              >
                {machine.wateringSequence ? `成长值 +${waterReward}` : "长出一片新芽"}
              </motion.span>
            </>
          )}
        </AnimatePresence>
      </div>

      <p className={styles.status} aria-live="polite">{statusCopy[machine.state]}</p>
      <TeaSeedlingControls
        state={machine.state}
        waterUnits={waterUnits}
        muted={muted}
        disabled={machine.busy}
        onWater={water}
        onToggleMuted={() => onMutedChange(!muted)}
      />
    </section>
  );
}
