import {
  Coffee,
  Droplets,
  Flame,
  Footprints,
  MoonStar,
  Sprout,
  type LucideIcon,
} from "lucide-react";
import type { CheckinMetric } from "@/lib/tea-growth-data";
import styles from "@/app/tea-growth/tea-growth.module.css";

const iconMap: Record<CheckinMetric["icon"], LucideIcon> = {
  water: Droplets,
  walk: Footprints,
  tea: Coffee,
  sleep: MoonStar,
  streak: Flame,
  sprout: Sprout,
};

const toneMap: Record<CheckinMetric["tone"], string> = {
  mint: styles.toneMint,
  blue: styles.toneBlue,
  lavender: styles.toneLavender,
  peach: styles.tonePeach,
  sun: styles.toneSun,
  leaf: styles.toneLeaf,
};

export function CheckinOverview({ items }: { items: readonly CheckinMetric[] }) {
  return (
    <section
      className={`${styles.section} ${styles.overviewSection}`}
      id="growth-records"
      aria-labelledby="overview-title"
    >
      <div className={styles.sectionHeader}>
        <div>
          <p className={styles.sectionKicker}>MY GROWTH</p>
          <h2 className={styles.sectionTitle} id="overview-title">
            成长记录
          </h2>
        </div>
        <p className={styles.sectionAside}>今日 6 项数据</p>
      </div>

      <div className={styles.overviewPanel}>
        <div className={styles.overviewGrid}>
          {items.map((item) => {
            const Icon = iconMap[item.icon];

            return (
              <article className={`${styles.metricCard} ${toneMap[item.tone]}`} key={item.id}>
                <div className={styles.metricTop}>
                  <span className={styles.metricIcon}>
                    <Icon size={18} strokeWidth={1.8} />
                  </span>
                </div>
                <p className={styles.metricLabel}>{item.label}</p>
                <p className={styles.metricValue}>{item.value}</p>
                <div className={styles.metricFooter}>
                  <span className={styles.metricTrack} aria-hidden="true">
                    <span className={styles.metricProgress} style={{ width: `${item.progress}%` }} />
                  </span>
                  <span className={styles.metricNote}>{item.note}</span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
