"use client";

import { motion, type TargetAndTransition, type Transition } from "framer-motion";
import { useId } from "react";
import teaSeedling from "@/public/images/tea-seedling-sprout-v3.png";
import type { SeedlingArtworkAdapterProps } from "./seedling.types";
import styles from "./seedling.module.css";

function plantMotion(
  state: SeedlingArtworkAdapterProps["state"],
  side: SeedlingArtworkAdapterProps["side"],
  gesture: SeedlingArtworkAdapterProps["idleGesture"],
  reducedMotion: boolean,
): { animate: TargetAndTransition; transition: Transition } {
  if (reducedMotion) {
    return { animate: { opacity: 1 }, transition: { duration: 0.12 } };
  }

  if (state === "touched") {
    return {
      animate: {
        rotate: side === "left" ? [-0.3, -2.2, 0.8, 0] : [0.3, 2.2, -0.8, 0],
        y: [0, 1, -6, 0],
        scaleY: [1, 0.99, 1.025, 1],
      },
      transition: { duration: 0.78, ease: [0.22, 1, 0.36, 1] },
    };
  }

  if (state === "noticed") {
    return {
      animate: { rotate: [0, 1.6], y: [0, -1] },
      transition: { duration: 0.28, ease: "easeOut" },
    };
  }

  if (state === "watering") {
    return {
      animate: { rotate: 1.2, y: 1, scaleY: 0.995 },
      transition: { duration: 0.34, ease: "easeOut" },
    };
  }

  if (state === "wet") {
    return {
      animate: { rotate: 0, y: 2, scaleY: 0.985 },
      transition: { duration: 0.25, ease: "easeIn" },
    };
  }

  if (state === "shaking") {
    return {
      animate: {
        rotate: [0, -4.2, 5, -3.2, 1.4, 0],
        x: [0, -1, 1.5, -1, 0.4, 0],
        y: [2, 1, 0, 1, 0],
      },
      transition: { duration: 0.58, ease: "easeInOut" },
    };
  }

  if (state === "happy") {
    return {
      animate: {
        y: [0, 3, -7, -2, 0],
        scaleX: [1, 1.02, 1, 1],
        scaleY: [1, 0.97, 1.035, 1],
      },
      transition: { duration: 0.68, ease: [0.22, 1, 0.36, 1] },
    };
  }

  if (state === "growing") {
    return {
      animate: { y: [0, -2, 0], scaleY: [1, 1.022, 1] },
      transition: { duration: 0.16, ease: "easeOut" },
    };
  }

  if (state === "thirsty") {
    return {
      animate: { y: [1, 2, 1], scaleY: [0.993, 0.988, 0.993] },
      transition: { duration: 6.5, repeat: Infinity, ease: "easeInOut" },
    };
  }

  if (state === "sleeping") {
    return {
      animate: { y: [1, 2, 1], scaleY: [0.995, 0.985, 0.995] },
      transition: { duration: 7, repeat: Infinity, ease: "easeInOut" },
    };
  }

  if (gesture === "stretch") {
    return {
      animate: { y: [0, -2, 0], scaleY: [1, 1.018, 1] },
      transition: { duration: 1.05, ease: "easeInOut" },
    };
  }

  return {
    animate: { y: [0, -1.2, 0], scaleY: [1, 1.008, 1] },
    transition: { duration: 4.4, repeat: Infinity, ease: "easeInOut" },
  };
}

function leafMotion(
  leaf: "left" | "right",
  state: SeedlingArtworkAdapterProps["state"],
  side: SeedlingArtworkAdapterProps["side"],
  gesture: SeedlingArtworkAdapterProps["idleGesture"],
  reducedMotion: boolean,
): { animate: TargetAndTransition; transition: Transition } {
  if (reducedMotion) {
    return { animate: { rotate: 0 }, transition: { duration: 0.12 } };
  }

  const direction = leaf === "left" ? -1 : 1;
  if (state === "touched") {
    const primary = side === leaf;
    return {
      animate: {
        rotate: primary
          ? [0, direction * 7, direction * -2.5, 0]
          : [0, direction * 2.5, direction * -1, 0],
      },
      transition: {
        delay: primary ? 0 : 0.1,
        duration: primary ? 0.66 : 0.58,
        ease: [0.22, 1, 0.36, 1],
      },
    };
  }

  if (state === "noticed") {
    return {
      animate: { rotate: leaf === "right" ? -2.4 : -0.8 },
      transition: { duration: 0.28, ease: "easeOut" },
    };
  }

  if (state === "watering") {
    return {
      animate: {
        rotate: leaf === "left" ? [0, 2.5, 1.5] : [0, -5, -3],
        y: leaf === "left" ? [0, 1.2, 0.8] : [0, 2.6, 1.2],
      },
      transition: { delay: leaf === "left" ? 0.12 : 0, duration: 0.55, ease: "easeOut" },
    };
  }

  if (state === "wet") {
    return {
      animate: { rotate: leaf === "left" ? 3.2 : -4.2, y: 2 },
      transition: { duration: 0.25, ease: "easeIn" },
    };
  }

  if (state === "shaking") {
    return {
      animate: {
        rotate: direction < 0
          ? [3, -9, 8, -5, 2.5, 0]
          : [-4, 8, -10, 6, -2.5, 0],
      },
      transition: {
        delay: leaf === "left" ? 0.04 : 0.11,
        duration: 0.64,
        ease: "easeInOut",
      },
    };
  }

  if (state === "happy") {
    return {
      animate: {
        rotate: leaf === "left" ? [0, -5, 1.8, 0] : [0, 5, -1.8, 0],
      },
      transition: {
        delay: leaf === "left" ? 0.06 : 0.13,
        duration: 0.62,
        ease: [0.22, 1, 0.36, 1],
      },
    };
  }

  if (state === "growing") {
    return {
      animate: { rotate: leaf === "left" ? -2.2 : 2.2 },
      transition: { duration: 0.16, ease: "easeOut" },
    };
  }

  if (state === "sleeping") {
    return {
      animate: { rotate: leaf === "left" ? 4 : -4 },
      transition: { duration: 2.4, ease: "easeInOut" },
    };
  }

  if (gesture === `breeze-${leaf}`) {
    return {
      animate: { rotate: [0, direction * 3.2, direction * -1.3, direction * 0.6, 0] },
      transition: { duration: 1.05, ease: "easeInOut" },
    };
  }

  if (gesture === "gather") {
    return {
      animate: { rotate: [0, direction * -3, direction * 1, 0] },
      transition: { delay: leaf === "left" ? 0 : 0.12, duration: 0.95, ease: "easeInOut" },
    };
  }

  if (gesture === "stretch") {
    return {
      animate: { rotate: [0, direction * 2, 0] },
      transition: { delay: leaf === "left" ? 0 : 0.14, duration: 1, ease: "easeInOut" },
    };
  }

  return {
    animate: { rotate: [direction * -0.5, direction * 1.2, direction * -0.5] },
    transition: {
      delay: leaf === "left" ? 0 : 0.14,
      duration: leaf === "left" ? 4.5 : 4.7,
      repeat: Infinity,
      ease: "easeInOut",
    },
  };
}

export function ExistingSeedlingAdapter({
  state,
  side,
  idleGesture,
  reducedMotion,
}: SeedlingArtworkAdapterProps) {
  const maskPrefix = useId().replaceAll(":", "");
  const leftClip = `${maskPrefix}-left-leaf`;
  const rightClip = `${maskPrefix}-right-leaf`;
  const stemClip = `${maskPrefix}-stem`;
  const soilClip = `${maskPrefix}-soil`;
  const rootMotion = plantMotion(state, side, idleGesture, reducedMotion);
  const leftMotion = leafMotion("left", state, side, idleGesture, reducedMotion);
  const rightMotion = leafMotion("right", state, side, idleGesture, reducedMotion);

  return (
    <svg
      className={styles.artworkSvg}
      viewBox="0 0 668 473"
      preserveAspectRatio="xMidYMax meet"
      role="img"
      aria-label="长着两片嫩绿茶叶的幼小茶苗"
    >
      <defs>
        <clipPath id={leftClip}>
          <path d="M108 18H356V249H108Z" />
        </clipPath>
        <clipPath id={rightClip}>
          <path d="M350 18H610V249H350Z" />
        </clipPath>
        <clipPath id={stemClip}>
          <path d="M315 165H378V333H315Z" />
        </clipPath>
        <clipPath id={soilClip}>
          <path d="M0 246H668V473H0Z" />
        </clipPath>
      </defs>

      <image
        href={teaSeedling.src}
        width="668"
        height="473"
        clipPath={`url(#${soilClip})`}
      />
      <motion.g
        initial={false}
        animate={rootMotion.animate}
        transition={rootMotion.transition}
        className={styles.plantGroup}
      >
        <image
          href={teaSeedling.src}
          width="668"
          height="473"
          clipPath={`url(#${stemClip})`}
        />
        <motion.g
          initial={false}
          animate={leftMotion.animate}
          transition={leftMotion.transition}
          className={styles.leftLeafGroup}
        >
          <image
            href={teaSeedling.src}
            width="668"
            height="473"
            clipPath={`url(#${leftClip})`}
          />
        </motion.g>
        <motion.g
          initial={false}
          animate={rightMotion.animate}
          transition={rightMotion.transition}
          className={styles.rightLeafGroup}
        >
          <image
            href={teaSeedling.src}
            width="668"
            height="473"
            clipPath={`url(#${rightClip})`}
          />
        </motion.g>
      </motion.g>
    </svg>
  );
}
