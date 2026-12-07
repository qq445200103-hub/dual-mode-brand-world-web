"use client";

import { LeafGlow } from "./LeafGlow";
import { worldLabels, type WorldMode, type WorldSide } from "./worldConfig";

interface WorldLeafProps {
  side: WorldSide;
  mode: WorldMode;
  onSelect: (side: WorldSide) => void;
}

export function WorldLeaf({ side, mode, onSelect }: WorldLeafProps) {
  const active = mode === side;
  const dimmed = mode !== "default" && !active;
  const label = worldLabels[side];

  return (
    <button
      type="button"
      className={`world-leaf world-leaf--${side} ${active ? "is-active" : ""} ${dimmed ? "is-dimmed" : ""}`}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(side);
      }}
      aria-label={active ? `点击${label.title}叶缘返回双叶首页` : `打开${label.title}`}
      aria-pressed={active}
      data-world-control
    >
      <LeafGlow side={side} />
    </button>
  );
}
