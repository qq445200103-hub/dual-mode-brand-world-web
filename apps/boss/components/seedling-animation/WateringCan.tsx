"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { SeedlingState } from "./seedling.types";
import styles from "./seedling.module.css";

interface WateringCanProps {
  state: SeedlingState;
  reducedMotion: boolean;
}

export function WateringCan({ state, reducedMotion }: WateringCanProps) {
  const visible = state === "noticed" || state === "watering";

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          className={styles.wateringCan}
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 42, y: -24, rotate: -18 }}
          animate={reducedMotion
            ? { opacity: 1 }
            : state === "noticed"
              ? { opacity: 1, x: 5, y: -1, rotate: -5 }
              : {
                opacity: [1, 1, 1, 1, 0],
                x: [5, 0, 0, 5, 48],
                y: [-1, 0, 1, 1, -28],
                rotate: [-5, -5, -30, -30, -8],
              }}
          exit={{ opacity: 0 }}
          transition={{
            duration: state === "watering" ? 1.9 : 0.28,
            ease: state === "watering" ? "easeInOut" : [0.22, 1, 0.36, 1],
          }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 72 58">
            <path d="M23 20h28v25c0 5-4 9-9 9H30c-4 0-7-3-7-7V20Z" />
            <path d="M50 24c13-2 17 4 17 11 0 8-5 13-14 13" />
            <path d="M22 27 5 35l3 6 17-5" />
            <path d="M31 13h12v8H31z" />
          </svg>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
