"use client";

import { ArrowRight, Bot, Leaf, Sprout } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, PointerEvent } from "react";
import { BOSS_WORK_URL, LIFE_CHECK_IN_ROUTE } from "./DualEntryHome";
import styles from "./DesignTestHome.module.css";

type GlowProperties = CSSProperties & {
  "--glow-x": string;
  "--glow-y": string;
};

function followPointer(event: PointerEvent<HTMLAnchorElement>) {
  const bounds = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--glow-x", `${event.clientX - bounds.left}px`);
  event.currentTarget.style.setProperty("--glow-y", `${event.clientY - bounds.top}px`);
}

const initialGlow = {
  "--glow-x": "50%",
  "--glow-y": "48%",
} as GlowProperties;

export function DesignTestHome() {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const referenceImage = `${basePath}/xiaochaling-home/dual-entry-reference.png`;
  const mobileStyle = {
    "--reference-image": `url("${referenceImage}")`,
  } as CSSProperties;

  return (
    <main className={styles.home}>
      <h1 className={styles.srOnly}>小茶灵，工作与生活的双入口</h1>

      <section className={styles.desktopHome} aria-label="小茶灵工作与生活双入口设计测试">
        <div className={styles.desktopStage}>
          <Image
            className={styles.referenceImage}
            src={referenceImage}
            alt=""
            fill
            priority
            unoptimized
            sizes="100vw"
          />
          <a
            className={`${styles.desktopHotspot} ${styles.workHotspot}`}
            href={BOSS_WORK_URL}
            aria-label="工作：进入 BOSS AI 主动工作入口"
            onPointerMove={followPointer}
            style={initialGlow}
          >
            <span className={styles.cursorGlow} aria-hidden="true" />
            <span className={styles.arrowEcho} aria-hidden="true"><ArrowRight size={20} strokeWidth={1.5} /></span>
            <span className={styles.srOnly}>工作，对接 BOSS，AI 主动工作并交付结果</span>
          </a>
          <Link
            className={`${styles.desktopHotspot} ${styles.lifeHotspot}`}
            href={LIFE_CHECK_IN_ROUTE}
            aria-label="生活：进入茶苗健康打卡与成长陪伴"
            onPointerMove={followPointer}
            style={initialGlow}
          >
            <span className={styles.cursorGlow} aria-hidden="true" />
            <span className={styles.arrowEcho} aria-hidden="true"><ArrowRight size={20} strokeWidth={1.5} /></span>
            <span className={styles.srOnly}>生活，进入茶苗健康打卡与成长陪伴</span>
          </Link>
        </div>
      </section>

      <section
        className={styles.mobileHome}
        style={mobileStyle}
        aria-label="小茶灵工作与生活双入口设计测试"
      >
        <div className={styles.mobileWash} aria-hidden="true" />
        <header className={styles.mobileHeader}>
          <h2>
            小茶灵
            <Leaf size={25} fill="currentColor" strokeWidth={1} aria-hidden="true" />
          </h2>
          <p><span />工作与生活的双入口<span /></p>
        </header>

        <div className={styles.mobileCards}>
          <a
            className={`${styles.mobileCard} ${styles.mobileWorkCard}`}
            href={BOSS_WORK_URL}
            aria-label="工作：进入 BOSS AI 主动工作入口"
          >
            <span className={styles.mobileVisual} aria-hidden="true">
              <i className={styles.orbitOne} />
              <i className={styles.orbitTwo} />
              <Bot size={36} strokeWidth={1.25} />
            </span>
            <span className={styles.mobileCopy}>
              <strong>工作</strong>
              <small>AI主动工作 · 结果直接交付</small>
            </span>
            <span className={styles.mobileArrow} aria-hidden="true"><ArrowRight size={20} /></span>
          </a>

          <Link
            className={`${styles.mobileCard} ${styles.mobileLifeCard}`}
            href={LIFE_CHECK_IN_ROUTE}
            aria-label="生活：进入茶苗健康打卡与成长陪伴"
          >
            <span className={styles.mobileVisual} aria-hidden="true">
              <i className={styles.lifeHalo} />
              <Sprout size={45} strokeWidth={1.15} />
            </span>
            <span className={styles.mobileCopy}>
              <strong>生活</strong>
              <small>茶苗成长 · 生活陪伴</small>
            </span>
            <span className={styles.mobileArrow} aria-hidden="true"><ArrowRight size={20} /></span>
          </Link>
        </div>
      </section>
    </main>
  );
}
