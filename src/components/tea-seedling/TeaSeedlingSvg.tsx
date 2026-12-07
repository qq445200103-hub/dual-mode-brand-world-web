"use client";

import { motion } from "framer-motion";
import { useId } from "react";
import { SEEDLING_TIMING } from "./teaSeedling.config";
import type {
  CropArtworkProps,
  InteractionSide,
  SeedlingAmbientAction,
  TeaSeedlingState,
} from "./teaSeedling.types";
import styles from "./teaSeedling.module.css";

const wetStates: TeaSeedlingState[] = ["watering", "wet", "shaking"];
const LEFT_LEAF_PATH = "M174 163C145 118 86 108 52 136c20 39 73 58 122 27Z";
const RIGHT_LEAF_PATH = "M178 159C203 108 265 98 306 127c-18 43-72 62-128 32Z";
const LEAF_TEXTURE_PATH = "/tea-seedling/tea-leaf-texture.png";

const ambientRotation = (action: SeedlingAmbientAction, side: InteractionSide) => {
  if (action === "open") return side === "left" ? -4 : 4;
  if (action === "left-flutter" && side === "left") return -5;
  if (action === "right-flutter" && side === "right") return 5;
  if (action === "fold") return side === "left" ? 3.5 : -3.5;
  if (action === "sunward") return -2;
  return 0;
};

const leafMotion = (
  state: TeaSeedlingState,
  side: InteractionSide,
  touchSide: InteractionSide,
  reducedMotion: boolean,
) => {
  if (reducedMotion) {
    if (state === "thirsty") return { rotate: side === "left" ? 6 : -7, y: 4 };
    if (state === "sleeping") return { rotate: side === "left" ? 11 : -12, y: 5 };
    return { rotate: 0, y: 0 };
  }

  if (state === "idle") {
    return {
      rotate: side === "left" ? [0, -1.8, 0] : [0, 1.25, 0],
      y: [0, -1.4, 0],
    };
  }
  if (state === "thirsty") {
    return {
      rotate: side === "left" ? [6, 7.5, 6] : [-7, -8, -7],
      y: [4, 5, 4],
    };
  }
  if (state === "sleeping") {
    return {
      rotate: side === "left" ? [11, 12, 11] : [-12, -13, -12],
      y: [5, 6, 5],
    };
  }
  if (state === "touched") {
    const primary = side === touchSide;
    return {
      rotate: primary
        ? side === "left" ? [0, -9, 2.5, 0] : [0, 9, -2.5, 0]
        : side === "left" ? [0, 3, -1, 0] : [0, -3, 1, 0],
      y: primary ? [0, -2, 0] : [0, 1, 0],
    };
  }
  if (state === "noticed") {
    return { rotate: side === "right" ? [0, 5, 3] : [0, 1.5, 1], y: [0, -1] };
  }
  if (state === "watering") {
    return {
      rotate: side === "left" ? [0, 5, 3.5] : [0, -8, -5.5],
      y: side === "left" ? [0, 3, 2] : [0, 5, 3],
    };
  }
  if (state === "wet") {
    return { rotate: side === "left" ? 6 : -8, y: 5 };
  }
  if (state === "shaking") {
    return {
      rotate: side === "left" ? [5, -13, 15, -8, 4, 0] : [-7, 12, -16, 10, -4, 0],
      y: [4, 1, 3, 0],
    };
  }
  if (state === "happy" || state === "growing") {
    return {
      rotate: side === "left" ? [4, -15, -10, -12] : [-5, 16, 10, 12],
      y: [3, -7, -3, 0],
    };
  }
  return { rotate: 0, y: 0 };
};

const leafTransition = (state: TeaSeedlingState, side: InteractionSide, reducedMotion: boolean) => {
  if (reducedMotion) return { duration: 0.01 };
  if (state === "idle" || state === "thirsty" || state === "sleeping") {
    return {
      duration: state === "sleeping" ? 6.4 : SEEDLING_TIMING.breathe + (side === "right" ? 0.18 : 0),
      repeat: Infinity,
      ease: "easeInOut" as const,
      delay: side === "right" ? 0.13 : 0,
    };
  }
  if (state === "shaking") {
    return {
      duration: 0.62,
      ease: [0.2, 0.85, 0.25, 1] as const,
      delay: side === "right" ? 0.1 : 0.055,
      times: [0, 0.2, 0.4, 0.62, 0.82, 1],
    };
  }
  if (state === "touched") {
    return { duration: 0.76, ease: [0.22, 0.82, 0.24, 1] as const };
  }
  return { duration: 0.52, ease: [0.2, 0.82, 0.26, 1] as const };
};

export function TeaSeedlingSvg({
  state,
  touchSide,
  windTick,
  ambientAction,
  growthStage,
  reducedMotion,
}: CropArtworkProps) {
  const id = useId().replaceAll(":", "");
  const leafGradient = `${id}-leaf`;
  const leafHighlight = `${id}-highlight`;
  const soilGradient = `${id}-soil`;
  const stemGradient = `${id}-stem`;
  const leftLeafClip = `${id}-left-leaf-clip`;
  const rightLeafClip = `${id}-right-leaf-clip`;
  const leafTextureUrl = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${LEAF_TEXTURE_PATH}`;
  const plantAnimation = reducedMotion
    ? {}
    : state === "touched"
      ? { y: [0, -7, 0], scaleY: [1, 1.035, 1] }
      : state === "noticed"
        ? { rotate: [0, 2.4, 1.8] }
        : state === "wet"
          ? { y: 4, scaleY: 0.975 }
          : state === "shaking"
            ? { rotate: [0, -7, 9, -6, 2, 0], x: [0, -2, 2, -1, 0] }
            : state === "happy" || state === "growing"
              ? { y: [4, 7, -9, -3, 0], scaleY: [0.97, 0.93, 1.1, 1.02, 1] }
              : state === "sleeping"
                ? { y: [5, 6, 5], scaleY: [0.96, 0.955, 0.96] }
                : state === "idle"
                  ? { y: [0, -1.5, 0], scaleY: [1, 1.012, 1] }
                  : {};
  const plantTransition = reducedMotion
    ? { duration: 0.01 }
    : state === "idle" || state === "sleeping"
      ? { duration: state === "sleeping" ? 6.4 : SEEDLING_TIMING.breathe, repeat: Infinity, ease: "easeInOut" as const }
      : { duration: state === "shaking" ? 0.56 : 0.72, ease: [0.2, 0.82, 0.24, 1] as const };
  const stageScale = 0.94 + Math.min(4, growthStage) * 0.018;
  const showBeads = wetStates.includes(state);

  return (
    <svg className={styles.cropArtwork} viewBox="0 0 360 300" aria-hidden="true">
      <defs>
        <linearGradient id={leafGradient} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#4d7e42" />
          <stop offset=".48" stopColor="#86ad50" />
          <stop offset="1" stopColor="#c1d96c" />
        </linearGradient>
        <linearGradient id={leafHighlight} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="rgba(255,255,220,.82)" />
          <stop offset="1" stopColor="rgba(255,255,220,0)" />
        </linearGradient>
        <linearGradient id={stemGradient} x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="#456f3b" />
          <stop offset="1" stopColor="#a7c765" />
        </linearGradient>
        <clipPath id={leftLeafClip}>
          <path d={LEFT_LEAF_PATH} />
        </clipPath>
        <clipPath id={rightLeafClip}>
          <path d={RIGHT_LEAF_PATH} />
        </clipPath>
        <radialGradient id={soilGradient} cx=".48" cy=".2" r=".72">
          <stop stopColor={state === "watering" || showBeads ? "#8c6a46" : "#a27d52"} />
          <stop offset=".62" stopColor={state === "watering" || showBeads ? "#624a36" : "#76573d"} />
          <stop offset="1" stopColor="#4d392e" />
        </radialGradient>
        <filter id={`${id}-soft-shadow`} x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#284c35" floodOpacity=".18" />
        </filter>
      </defs>

      <motion.ellipse
        cx="178"
        cy="267"
        rx="92"
        ry="15"
        fill="rgba(38,72,50,.18)"
        animate={
          reducedMotion
            ? {}
            : state === "touched" || state === "happy" || state === "growing"
              ? { scaleX: [1, 0.83, 1], opacity: [0.18, 0.1, 0.18] }
              : state === "shaking"
                ? { scaleX: [1, 0.9, 1.06, 0.94, 1] }
                : state === "idle"
                  ? { scaleX: [1, 0.97, 1], opacity: [0.18, 0.14, 0.18] }
                  : {}
        }
        transition={
          state === "idle"
            ? { duration: SEEDLING_TIMING.breathe, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.7, ease: "easeOut" }
        }
        style={{ transformOrigin: "178px 267px" }}
      />

      <path
        d="M82 247C97 218 137 207 179 209c49-3 88 9 103 38-17 31-65 39-105 37-45 2-82-9-95-37Z"
        fill={`url(#${soilGradient})`}
        filter={`url(#${id}-soft-shadow)`}
      />
      <path d="M95 244c29-17 137-22 173 0-28 13-144 17-173 0Z" fill="rgba(210,169,104,.18)" />
      {(state === "watering" || showBeads) && (
        <motion.path
          d="M118 236c33-10 86-10 121 0-31 8-88 9-121 0Z"
          fill="rgba(219,238,204,.24)"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.8, 0.45] }}
          transition={{ duration: 0.7 }}
        />
      )}

      <motion.g
        animate={plantAnimation}
        transition={plantTransition}
        style={{ transformOrigin: "176px 235px", scale: stageScale }}
      >
        <path
          d="M176 231C174 205 176 180 176 157"
          fill="none"
          stroke={`url(#${stemGradient})`}
          strokeWidth="7"
          strokeLinecap="round"
        />

        <motion.g
          key={`left-wind-${windTick}`}
          animate={windTick && !reducedMotion ? { rotate: [0, -3.2, 1.5, -0.7, 0] } : { rotate: 0 }}
          transition={{ duration: 1.05, ease: "easeInOut" }}
          style={{ transformOrigin: "174px 163px" }}
        >
          <motion.g
            animate={{ rotate: ambientRotation(ambientAction, "left") }}
            transition={{ duration: 0.72, ease: "easeInOut" }}
            style={{ transformOrigin: "174px 163px" }}
          >
            <motion.g
              animate={leafMotion(state, "left", touchSide, reducedMotion)}
              transition={leafTransition(state, "left", reducedMotion)}
              style={{ transformOrigin: "174px 163px" }}
            >
              <g clipPath={`url(#${leftLeafClip})`} filter={`url(#${id}-soft-shadow)`}>
                <image
                  href={leafTextureUrl}
                  width="1254"
                  height="1254"
                  transform="translate(-5 4) scale(.3)"
                  preserveAspectRatio="none"
                />
              </g>
              <path
                d={LEFT_LEAF_PATH}
                fill="none"
                stroke="rgba(231,255,191,.42)"
                strokeWidth="1.15"
              />
            </motion.g>
          </motion.g>
        </motion.g>

        <motion.g
          key={`right-wind-${windTick}`}
          animate={windTick && !reducedMotion ? { rotate: [0, 2.4, -1.2, 0.7, 0] } : { rotate: 0 }}
          transition={{ duration: 1.08, delay: 0.12, ease: "easeInOut" }}
          style={{ transformOrigin: "178px 159px" }}
        >
          <motion.g
            animate={{ rotate: ambientRotation(ambientAction, "right") }}
            transition={{ duration: 0.74, delay: 0.08, ease: "easeInOut" }}
            style={{ transformOrigin: "178px 159px" }}
          >
            <motion.g
              animate={leafMotion(state, "right", touchSide, reducedMotion)}
              transition={leafTransition(state, "right", reducedMotion)}
              style={{ transformOrigin: "178px 159px" }}
            >
              <g clipPath={`url(#${rightLeafClip})`} filter={`url(#${id}-soft-shadow)`}>
                <image
                  href={leafTextureUrl}
                  width="1254"
                  height="1254"
                  transform="translate(-20 -8) scale(.31)"
                  preserveAspectRatio="none"
                />
              </g>
              <path
                d={RIGHT_LEAF_PATH}
                fill="none"
                stroke="rgba(231,255,191,.4)"
                strokeWidth="1.15"
              />
            </motion.g>
          </motion.g>
        </motion.g>

        <motion.g
          animate={
            reducedMotion
              ? {}
              : state === "shaking"
                ? { rotate: [0, -8, 10, -6, 0] }
                : state === "growing"
                  ? { scaleY: [1, 1.18, 1.1], y: [0, -7, -4] }
                  : state === "idle"
                    ? { scaleY: [1, 1.035, 1], y: [0, -2, 0] }
                    : {}
          }
          transition={
            state === "idle"
              ? { duration: SEEDLING_TIMING.breathe, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.58, ease: "easeOut" }
          }
          style={{ transformOrigin: "176px 160px" }}
        >
          <path
            d="M176 164c-11-18-10-39 2-54 14 18 12 39-2 54Z"
            fill={`url(#${leafGradient})`}
            filter={`url(#${id}-soft-shadow)`}
          />
          <path d="M177 157c0-17 1-28 2-40" fill="none" stroke="rgba(238,247,198,.58)" strokeWidth="1.5" strokeLinecap="round" />
        </motion.g>

        {showBeads && (
          <g>
            {[
              { cx: 116, cy: 138, r: 4.6 },
              { cx: 149, cy: 151, r: 3.4 },
              { cx: 223, cy: 140, r: 4.2 },
              { cx: 268, cy: 128, r: 3.1 },
              { cx: 179, cy: 131, r: 2.8 },
            ].map((drop, index) => (
              <motion.circle
                key={`${drop.cx}-${drop.cy}`}
                {...drop}
                fill="rgba(199,235,239,.84)"
                stroke="rgba(255,255,255,.78)"
                strokeWidth="1"
                initial={{ opacity: 0, scale: 0 }}
                animate={state === "shaking" ? { opacity: [1, 0], scale: [1, 0.65] } : { opacity: 1, scale: 1 }}
                transition={{ duration: state === "shaking" ? 0.24 : 0.35, delay: index * 0.045 }}
                style={{ transformOrigin: `${drop.cx}px ${drop.cy}px` }}
              />
            ))}
          </g>
        )}
      </motion.g>
    </svg>
  );
}
