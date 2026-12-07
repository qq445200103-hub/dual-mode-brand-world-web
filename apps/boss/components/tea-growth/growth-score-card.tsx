"use client";

import styles from "@/app/tea-growth/tea-growth.module.css";

interface GrowthScoreCardProps {
  value: number;
  state: string;
  level: number;
  stage: string;
  growthPoints: number;
  nextLevelPoints: number;
  checkedIn: boolean;
  watering: boolean;
  onWater: () => void;
}

export function GrowthScoreCard({
  value,
  state,
  level,
  stage,
  growthPoints,
  nextLevelPoints,
  checkedIn,
  watering,
  onWater,
}: GrowthScoreCardProps) {
  const progress = Math.round((growthPoints / nextLevelPoints) * 100);

  return (
    <article className={styles.scoreCard}>
      <div className={styles.plantLevel}>
        <p className={styles.levelLine}>
          <span>Lv.{level}</span>
          <strong>{stage}</strong>
        </p>
        <p className={styles.growthLine}>
          成长值 <strong>{growthPoints}/{nextLevelPoints}</strong>
        </p>
        <span className={styles.growthTrack} aria-label={`成长进度 ${progress}%`}>
          <span className={styles.growthProgress} style={{ width: `${progress}%` }} />
        </span>
        <p className={styles.scoreState}>
          今日状态 {value}% · {checkedIn ? "已浇灌" : state}
        </p>
      </div>
      <button
        className={`${styles.checkinButton} ${checkedIn ? styles.checkinButtonDone : ""}`}
        type="button"
        onClick={onWater}
        disabled={watering}
        aria-busy={watering}
      >
        {watering ? "正在浇水" : checkedIn ? "今日已浇灌" : "去浇灌"}
      </button>
    </article>
  );
}
