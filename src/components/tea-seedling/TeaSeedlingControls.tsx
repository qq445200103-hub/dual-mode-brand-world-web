"use client";

import { Droplets, Volume2, VolumeX } from "lucide-react";
import type { TeaSeedlingState } from "./teaSeedling.types";
import styles from "./teaSeedling.module.css";

export function TeaSeedlingControls({
  state,
  waterUnits,
  muted,
  disabled,
  onWater,
  onToggleMuted,
}: {
  state: TeaSeedlingState;
  waterUnits: number;
  muted: boolean;
  disabled: boolean;
  onWater: () => void;
  onToggleMuted: () => void;
}) {
  const watering = ["noticed", "watering", "wet", "shaking", "happy", "growing"].includes(state);
  const buttonLabel = watering
    ? state === "growing" ? "正在生长" : "正在浇水"
    : waterUnits < 1
      ? "完成补水打卡后浇水"
      : "给小茶苗浇水";

  return (
    <div className={styles.controls}>
      <button
        type="button"
        className={styles.waterButton}
        disabled={disabled || waterUnits < 1}
        onClick={onWater}
        aria-label={`${buttonLabel}，剩余露水 ${waterUnits}`}
      >
        <Droplets size={17} aria-hidden="true" />
        <span>{buttonLabel}</span>
        <i>{watering ? "请稍候" : `露水 ${waterUnits}`}</i>
      </button>
      <button
        type="button"
        className={styles.soundButton}
        onClick={onToggleMuted}
        aria-label={muted ? "开启小茶苗音效" : "静音小茶苗音效"}
        aria-pressed={muted}
      >
        {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
      </button>
    </div>
  );
}
