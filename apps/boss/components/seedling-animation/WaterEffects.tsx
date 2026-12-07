"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { CSSProperties } from "react";
import { seedlingAnimationConfig } from "./seedling.config";
import type { SeedlingState } from "./seedling.types";
import styles from "./seedling.module.css";

interface WaterEffectsProps {
  state: SeedlingState;
  showGrowthReward: boolean;
  reducedMotion: boolean;
}

export function WaterEffects({
  state,
  showGrowthReward,
  reducedMotion,
}: WaterEffectsProps) {
  const pouring = state === "watering";
  const damp = pouring || state === "wet" || state === "shaking";
  const celebrating = state === "happy" || state === "growing";

  return (
    <div className={styles.effectsLayer} aria-hidden="true">
      <span className={`${styles.wetSoilOverlay} ${damp ? styles.wetSoilOverlayVisible : ""}`} />

      {pouring ? (
        <>
          <span className={styles.waterStream} />
          <span className={styles.fallingDrops}>
            {Array.from({ length: seedlingAnimationConfig.waterDroplets }, (_, index) => (
              <i key={index} style={{ "--drop-index": index } as CSSProperties} />
            ))}
          </span>
        </>
      ) : null}

      {damp ? (
        <span className={`${styles.leafBeads} ${state === "shaking" ? styles.leafBeadsShaking : ""}`}>
          {Array.from({ length: seedlingAnimationConfig.leafBeads }, (_, index) => (
            <i key={index} style={{ "--bead-index": index } as CSSProperties} />
          ))}
        </span>
      ) : null}

      {state === "shaking" ? (
        <span className={styles.shakenDrops}>
          {Array.from({ length: 5 }, (_, index) => (
            <i key={index} style={{ "--shake-index": index } as CSSProperties} />
          ))}
        </span>
      ) : null}

      <AnimatePresence>
        {celebrating ? (
          <motion.span
            className={styles.successHeart}
            initial={{ opacity: 0, scale: 0.55, y: 4 }}
            animate={reducedMotion
              ? { opacity: 1, scale: 1 }
              : { opacity: [0, 1, 1, 0], scale: [0.55, 1.08, 1, 0.92], y: [4, -8, -19, -28] }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.2 : 0.72, ease: "easeOut" }}
          >
            ♥
          </motion.span>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {celebrating && showGrowthReward ? (
          <motion.span
            className={styles.growthReward}
            initial={{ opacity: 0, y: 5, scale: 0.92 }}
            animate={{ opacity: 1, y: reducedMotion ? 0 : -6, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.15 : 0.35 }}
          >
            成长值 +5
          </motion.span>
        ) : null}
      </AnimatePresence>

      {celebrating ? <span className={styles.successGlow} /> : null}
    </div>
  );
}
