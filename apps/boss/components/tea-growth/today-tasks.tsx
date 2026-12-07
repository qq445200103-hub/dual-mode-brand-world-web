"use client";

import { Check, Coffee, Droplets, Footprints, Leaf, MoonStar, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import {
  readHealthCheckinState,
  type HealthTaskId,
  writeHealthCheckinState,
} from "@/lib/health-checkin-store";
import type { DailyTask } from "@/lib/tea-growth-data";
import styles from "@/app/tea-growth/tea-growth.module.css";

const iconMap: Record<DailyTask["icon"], LucideIcon> = {
  water: Droplets,
  walk: Footprints,
  tea: Coffee,
  sleep: MoonStar,
};

interface TodayTasksProps {
  tasks: readonly DailyTask[];
  rewardTitle: string;
  rewardDescription: string;
  currentDays: number;
  targetDays: number;
}

export function TodayTasks({
  tasks,
  rewardTitle,
  rewardDescription,
  currentDays,
  targetDays,
}: TodayTasksProps) {
  const [completion, setCompletion] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(tasks.map((task) => [task.id, task.completed])),
  );

  useEffect(() => {
    setCompletion(readHealthCheckinState().taskCompletion);
  }, []);

  const toggleTask = (taskId: string) => {
    const typedTaskId = taskId as HealthTaskId;
    const next = writeHealthCheckinState((current) => ({
      taskCompletion: {
        ...current.taskCompletion,
        [typedTaskId]: !current.taskCompletion[typedTaskId],
      },
    }));
    setCompletion(next.taskCompletion);
  };

  return (
    <section
      className={styles.tasksSection}
      id="daily-checkin"
      aria-labelledby="tasks-title"
    >
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle} id="tasks-title">今日打卡</h2>
        <div
          className={styles.headerMilestone}
          title={`${rewardTitle}：${rewardDescription}`}
        >
          <span className={styles.headerMilestoneIcon}><Leaf size={12} fill="currentColor" /></span>
          <span>
            <strong>{rewardTitle}</strong>
            <small>龙井礼盒 · {currentDays}/{targetDays}天</small>
          </span>
        </div>
      </div>

      <div className={styles.dailyGrid}>
        {tasks.map((task) => {
          const Icon = iconMap[task.icon];
          const completed = completion[task.id];

          return (
            <article
              className={`${styles.dailyTask} ${completed ? styles.dailyTaskCompleted : ""}`}
              key={task.id}
            >
              <span className={`${styles.dailyIcon} ${styles[`dailyIcon${task.icon}`]}`}>
                <Icon size={18} strokeWidth={1.8} />
              </span>
              <span className={styles.dailyLabel}>{task.label}</span>
              <span className={styles.dailyTarget}>{task.target}</span>
              <button
                className={`${styles.dailyAction} ${completed ? styles.dailyActionDone : ""}`}
                type="button"
                aria-pressed={completed}
                aria-label={`${task.label}：${completed ? "已完成" : "标记完成"}`}
                onClick={() => toggleTask(task.id)}
              >
                <Check size={13} strokeWidth={2.7} aria-hidden="true" />
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
