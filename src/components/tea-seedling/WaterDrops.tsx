"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { TeaSeedlingState } from "./teaSeedling.types";
import styles from "./teaSeedling.module.css";

const pourDrops = [
  { x: 229, y: 105, delay: 0.02, size: 5 },
  { x: 217, y: 121, delay: 0.15, size: 4 },
  { x: 239, y: 137, delay: 0.27, size: 6 },
  { x: 207, y: 151, delay: 0.39, size: 3 },
  { x: 232, y: 167, delay: 0.5, size: 4 },
  { x: 194, y: 178, delay: 0.61, size: 3 },
];

const shakeDrops = [
  { x: 116, y: 137, tx: -64, ty: -26, size: 5 },
  { x: 145, y: 151, tx: -42, ty: -48, size: 3 },
  { x: 221, y: 137, tx: 54, ty: -42, size: 5 },
  { x: 264, y: 128, tx: 68, ty: -18, size: 3 },
  { x: 179, y: 130, tx: 18, ty: -62, size: 4 },
  { x: 239, y: 151, tx: 45, ty: -29, size: 3 },
];

export function WaterDrops({
  state,
  particleBudget,
  reducedMotion,
}: {
  state: TeaSeedlingState;
  particleBudget: number;
  reducedMotion: boolean;
}) {
  const pouring = state === "watering";
  const lastDrop = state === "wet";
  const shaking = state === "shaking";

  return (
    <svg className={styles.waterDrops} viewBox="0 0 360 300" aria-hidden="true">
      <AnimatePresence>
        {pouring && (
          <motion.g key="pour">
            <motion.path
              d="M272 69C257 90 238 109 225 143c-7 17-14 31-27 45"
              fill="none"
              stroke="rgba(125,199,211,.68)"
              strokeWidth="8"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={reducedMotion ? { pathLength: 1, opacity: 0.55 } : { pathLength: [0, 1, 1], opacity: [0, 0.78, 0.5], strokeWidth: [3, 9, 6] }}
              exit={{ pathLength: 0.72, opacity: 0 }}
              transition={{ duration: reducedMotion ? 0.12 : 0.72, ease: "easeInOut" }}
            />
            {pourDrops.slice(0, particleBudget).map((drop) => (
              <motion.circle
                key={`${drop.x}-${drop.y}`}
                cx={drop.x}
                cy={drop.y}
                r={drop.size}
                fill="rgba(158,218,226,.84)"
                initial={{ opacity: 0, y: -18, scale: 0.5 }}
                animate={reducedMotion ? { opacity: 0.7 } : { opacity: [0, 1, 0], y: [0, 38, 76], x: [0, -3, 2], scale: [0.6, 1, 0.72] }}
                transition={{ duration: reducedMotion ? 0.15 : 0.82, delay: reducedMotion ? 0 : drop.delay, repeat: reducedMotion ? 0 : 1 }}
              />
            ))}
          </motion.g>
        )}
        {lastDrop && (
          <motion.path
            key="last-drop"
            d="M238 96c-7 9-8 14 0 20 8-6 7-12 0-20Z"
            fill="rgba(154,215,225,.88)"
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: [1, 1, 0], y: [0, 58, 104] }}
            transition={{ duration: reducedMotion ? 0.12 : 0.52, ease: "easeIn" }}
          />
        )}
        {shaking && (
          <motion.g key="shake-drops">
            {shakeDrops.slice(0, particleBudget).map((drop, index) => (
              <motion.circle
                key={`${drop.x}-${drop.y}`}
                cx={drop.x}
                cy={drop.y}
                r={drop.size}
                fill="rgba(163,218,225,.86)"
                stroke="rgba(255,255,255,.7)"
                strokeWidth=".8"
                initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                animate={{ opacity: [1, 0.9, 0], x: [0, drop.tx * 0.55, drop.tx], y: [0, drop.ty, drop.ty + 28], scale: [1, 0.84, 0.5] }}
                transition={{ duration: reducedMotion ? 0.12 : 0.55, delay: reducedMotion ? 0 : index * 0.035, ease: "easeOut" }}
              />
            ))}
          </motion.g>
        )}
      </AnimatePresence>
    </svg>
  );
}
