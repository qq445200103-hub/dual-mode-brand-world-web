import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { Gift, HeartPulse, Leaf, Sprout, Users } from "lucide-react";
import { BottomNav } from "@/components/tea-growth/bottom-nav";
import { CheckinHeader } from "@/components/tea-growth/checkin-header";
import { AnimatedGrowthHero } from "@/components/tea-growth/animated-growth-hero";
import { RewardBanner } from "@/components/tea-growth/reward-banner";
import { TodayTasks } from "@/components/tea-growth/today-tasks";
import { teaGrowthData } from "@/lib/tea-growth-data";
import springTeaBanner from "@/public/images/spring-tea-banner.png";
import styles from "./tea-growth.module.css";

export const metadata: Metadata = {
  title: "茶苗成长打卡 | 小茶灵",
  description: "和小茶灵一起记录健康习惯，陪伴茶苗成长。",
};

export default function TeaGrowthPage() {
  const { user, plant, tasks, reward } = teaGrowthData;
  const pageStyle = {
    "--world-landscape": `url(${springTeaBanner.src})`,
  } as CSSProperties;

  return (
    <main className={styles.pageShell} style={pageStyle}>
      <span className={styles.ambientOrb} />
      <span className={styles.ambientLeaf} />

      <div className={styles.worldStage}>
        <aside className={styles.worldIntro} aria-label="小茶灵生活世界介绍">
          <div className={styles.introBrand}>
            <span className={styles.introBrandIcon}>
              <Sprout size={25} strokeWidth={2.1} />
            </span>
            <div>
              <p className={styles.introTitle}>小茶灵 · 生活世界</p>
              <p className={styles.introSubtitle}>打卡养成 · 社区互动 · 茶品陪伴</p>
            </div>
          </div>

          <nav className={styles.introNav} aria-label="生活世界功能">
            <a className={`${styles.introNavItem} ${styles.introNavActive}`} href="#daily-checkin">
              <span><Sprout size={17} /></span>
              <div><strong>茶苗打卡</strong><small>每日打卡，陪伴茶苗成长</small></div>
            </a>
            <a className={styles.introNavItem} href="#growth-world">
              <span><HeartPulse size={17} /></span>
              <div><strong>健康习惯</strong><small>喝水、运动、早睡、喝茶</small></div>
            </a>
            <a className={styles.introNavItem} href="#reward">
              <span><Gift size={17} /></span>
              <div><strong>成长奖励</strong><small>积累成长值，收获茶礼</small></div>
            </a>
            <a className={styles.introNavItem} href="/boss/social-teahouse">
              <span><Users size={17} /></span>
              <div><strong>社交茶馆</strong><small>分享生活，遇见同好</small></div>
            </a>
          </nav>

          <p className={styles.introQuote}>
            <Leaf size={16} fill="currentColor" />
            每一次打卡，都是向美好生活迈进的一小步。
          </p>
        </aside>

        <section className={styles.phoneShell} aria-label="生活世界茶苗打卡">
          <div className={styles.phoneInner}>
            <CheckinHeader companionDays={user.companionDays} />
            <div className={styles.worldCard}>
              <TodayTasks
                tasks={tasks}
                rewardTitle={reward.title}
                rewardDescription={reward.description}
                currentDays={reward.currentDays}
                targetDays={reward.targetDays}
              />
              <AnimatedGrowthHero
                companionName={user.name}
                message={plant.message}
                value={user.growthValue}
                state={user.growthState}
                level={plant.level}
                stage={plant.stage}
                growthPoints={plant.growthPoints}
                nextLevelPoints={plant.nextLevelPoints}
              />
            </div>
            <RewardBanner />
          </div>
          <BottomNav />
        </section>
      </div>
    </main>
  );
}
