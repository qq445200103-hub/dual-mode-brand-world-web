import { Check, Droplet, Gift } from "lucide-react";
import styles from "@/app/tea-growth/tea-growth.module.css";

export function RewardBanner() {
  return (
    <section className={styles.rewardSection} id="reward" aria-labelledby="daily-reward-title">
      <div className={styles.rewardHeader}>
        <h2 className={styles.rewardHeading} id="daily-reward-title">
          <Check size={14} />
          今日成长奖励
        </h2>
        <span>全部打卡后自动领取</span>
      </div>

      <div className={styles.rewardRow}>
        <div className={styles.rewardToken}>
          <span className={styles.rewardTokenIcon}><Gift size={15} /></span>
          <strong>+20</strong>
          <small>成长值</small>
        </div>
        <div className={styles.rewardToken}>
          <span className={`${styles.rewardTokenIcon} ${styles.rewardTokenTea}`}>
            <Droplet size={15} />
          </span>
          <strong>浇水</strong>
          <small>×1</small>
        </div>
        <span className={styles.claimedButton}>已领取</span>
      </div>
    </section>
  );
}
