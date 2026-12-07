import type { CSSProperties, ReactNode } from "react";
import { Leaf, Sparkles } from "lucide-react";
import springTeaBanner from "@/public/images/spring-tea-banner.png";
import styles from "@/app/tea-growth/tea-growth.module.css";

interface GreetingHeroProps {
  companionName: string;
  message: string;
  hydration: number;
  seedling: ReactNode;
  scoreCard: ReactNode;
}

export function GreetingHero({
  companionName,
  message,
  hydration,
  seedling,
  scoreCard,
}: GreetingHeroProps) {
  const heroStyle = {
    "--tea-garden-image": `url(${springTeaBanner.src})`,
  } as CSSProperties;

  return (
    <section
      className={styles.hero}
      style={heroStyle}
      id="growth-world"
      aria-label={`${companionName}的茶苗成长世界`}
    >
      <span className={styles.heroMist} />
      <span className={styles.heroLeafOne} />
      <span className={styles.heroLeafTwo} />
      <p className={styles.companionBubble}>
        <Sparkles size={12} />
        {message}
      </p>
      <div className={styles.mascotStage} aria-label="正在幼苗期的茶苗小伙伴">
        {seedling}
      </div>
      <div className={styles.growthStatusCopy}>
        <strong><Leaf size={11} fill="currentColor" /> 今天又长高了一点</strong>
        <span>嫩芽舒展 · 阳光充足</span>
        <small>今日水分 {hydration}% · 心情很好</small>
      </div>
      {scoreCard}
    </section>
  );
}
