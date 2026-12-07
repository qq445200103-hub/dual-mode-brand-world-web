"use client";

import { Bell, ChevronsDown, Sprout, UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { LifeWorldPanel } from "./LifeWorldPanel";
import { WorkWorldPanel } from "./WorkWorldPanel";
import { WorldLeaf } from "./WorldLeaf";
import { WorldNavigation } from "./WorldNavigation";
import { worldImages, type WorldMode, type WorldSide } from "./worldConfig";

const worldAlt: Record<WorldMode, string> = {
  default: "小茶灵双叶树苗，左叶是清新工作世界，右叶是温暖生活世界",
  work: "小茶灵工作世界展开，叶片中是创作、会议与轻科技场景",
  life: "小茶灵生活世界展开，叶片中是喝茶、游戏与游乐场景",
};

export function SeedlingWorld() {
  const [mode, setMode] = useState<WorldMode>("default");
  const [failedImages, setFailedImages] = useState<Partial<Record<WorldMode, boolean>>>({});
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const imageSrc = worldImages[mode];
  const imageFailed = Boolean(failedImages[mode]);

  const selectWorld = (side: WorldSide) => {
    setMode((current) => current === side ? "default" : side);
  };

  const resetWorld = () => setMode("default");

  const handlePointerUp = (event: React.PointerEvent<HTMLElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start) return;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) < 56 || Math.abs(deltaX) < Math.abs(deltaY) * 1.4) return;
    selectWorld(deltaX < 0 ? "life" : "work");
  };

  return (
    <main
      className={`seedling-world seedling-world--${mode} ${imageFailed ? "has-image-fallback" : ""}`}
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("[data-world-control]")) return;
        if (mode !== "default") resetWorld();
      }}
    >
      <div
        className="world-backdrop"
        aria-hidden="true"
        style={{ "--world-image": `url("${imageSrc}")` } as React.CSSProperties}
      />

      <section
        className="world-artboard"
        aria-label="小茶灵双叶世界"
        onPointerDown={(event) => {
          if ((event.target as HTMLElement).closest("[data-world-control]")) return;
          pointerStart.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerUp={handlePointerUp}
      >
        {!imageFailed && (
          <Image
            key={imageSrc}
            className="world-art"
            src={imageSrc}
            alt={worldAlt[mode]}
            fill
            priority
            sizes="(max-width: 767px) 100vw, 57vh"
            onError={() => setFailedImages((current) => ({ ...current, [mode]: true }))}
          />
        )}

        {imageFailed && (
          <div className="world-image-fallback" role="img" aria-label={worldAlt[mode]}>
            <span className="fallback-leaf fallback-leaf--work" />
            <span className="fallback-leaf fallback-leaf--life" />
            <span className="fallback-stem" />
          </div>
        )}

        <header className="world-utility" data-world-control>
          <Link className="utility-orb utility-orb--profile" href="/profile" aria-label="进入个人中心">
            <UserRound size={21} />
          </Link>
          <Link className="world-brand" href="/" aria-label="小茶灵首页">
            <span className="world-brand__mark"><Sprout size={25} /></span>
            <strong>小茶灵</strong>
          </Link>
          <Link className="utility-orb utility-orb--notice" href="/tea-house" aria-label="查看茶馆消息">
            <Bell size={22} />
            <i />
          </Link>
        </header>

        <div className="leaf-stage">
          <WorldLeaf side="work" mode={mode} onSelect={selectWorld} />
          <WorldLeaf side="life" mode={mode} onSelect={selectWorld} />
        </div>

        {mode !== "default" && (
          <span
            key={mode}
            className={`world-transition-glare world-transition-glare--${mode}`}
            aria-hidden="true"
          >
            <i />
          </span>
        )}

        {mode === "work" && <WorkWorldPanel />}
        {mode === "life" && <LifeWorldPanel />}

        {mode !== "default" && (
          <button
            type="button"
            className={`world-collapse world-collapse--${mode}`}
            onClick={(event) => {
              event.stopPropagation();
              resetWorld();
            }}
            aria-label={`收起${mode === "work" ? "工作世界" : "生活世界"}`}
            data-world-control
          >
            <span>返回双叶</span>
            <ChevronsDown size={15} />
          </button>
        )}

        <WorldNavigation onHome={resetWorld} />

        <span className="sr-only" aria-live="polite">
          {mode === "default" ? "当前为双叶首页" : `已打开${mode === "work" ? "工作世界" : "生活世界"}`}
        </span>
      </section>
    </main>
  );
}
