import { CalendarDays } from "lucide-react";
import styles from "@/app/tea-growth/tea-growth.module.css";

interface CheckinHeaderProps {
  companionDays: number;
}

export function CheckinHeader({ companionDays }: CheckinHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.worldHeading}>
        <div>
          <h1>生活世界</h1>
          <p>健康成长，好好生活</p>
        </div>
      </div>
      <a
        className={styles.calendarButton}
        href="#daily-checkin"
        aria-label={`查看第 ${companionDays} 天打卡日历`}
      >
        <CalendarDays size={15} strokeWidth={2} />
        打卡日历
      </a>
    </header>
  );
}
