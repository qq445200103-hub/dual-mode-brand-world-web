"use client";

import { motion } from "framer-motion";
import styles from "./teaSeedling.module.css";

export function WateringCan({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <motion.svg
      className={styles.wateringCan}
      viewBox="0 0 142 112"
      initial={reducedMotion ? { opacity: 0 } : { x: 88, y: -68, rotate: 18, opacity: 0 }}
      animate={
        reducedMotion
          ? { opacity: [0, 1, 0] }
          : {
              x: [88, 42, 4, 0, 0, 30, 86],
              y: [-68, -34, -5, -3, -3, -28, -62],
              rotate: [18, 10, -4, -28, -27, 5, 17],
              opacity: [0, 1, 1, 1, 1, 0.9, 0],
            }
      }
      transition={
        reducedMotion
          ? { duration: 0.36, times: [0, 0.45, 1] }
          : { duration: 2.34, times: [0, 0.16, 0.31, 0.42, 0.7, 0.84, 1], ease: "easeInOut" }
      }
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="can-body" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#e8c685" />
          <stop offset=".55" stopColor="#c79c59" />
          <stop offset="1" stopColor="#a77b43" />
        </linearGradient>
        <linearGradient id="can-light" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#fff4cc" />
          <stop offset="1" stopColor="#d6ad68" />
        </linearGradient>
      </defs>
      <path d="M58 34c-2-22 35-28 45-4 5 12-1 23-8 29" fill="none" stroke="#a87b44" strokeWidth="8" strokeLinecap="round" />
      <path d="M52 39h53l-5 48c-1 9-8 15-17 15H67c-10 0-17-7-18-17l3-46Z" fill="url(#can-body)" />
      <path d="M56 44h42" stroke="rgba(255,248,221,.55)" strokeWidth="3" strokeLinecap="round" />
      <path d="M54 53 21 68 9 58l43-23Z" fill="url(#can-light)" />
      <path d="m9 58 12 10-15 5c-6-5-5-10 3-15Z" fill="#b98a4d" />
      <path d="M64 31c1-8 21-10 28-2" fill="none" stroke="#8f6638" strokeWidth="5" strokeLinecap="round" />
      <path d="M66 49c10-5 22-4 30 0" fill="none" stroke="rgba(255,255,239,.34)" strokeWidth="4" strokeLinecap="round" />
    </motion.svg>
  );
}
