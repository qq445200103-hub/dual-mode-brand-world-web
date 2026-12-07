"use client";

import Image from "next/image";
import {
  Bell,
  Check,
  ClipboardCheck,
  Coffee,
  Droplets,
  Flame,
  Footprints,
  Gift,
  Leaf,
  Map,
  MoonStar,
  Search,
  Sparkles,
  Sprout,
  SunMedium,
  type LucideIcon,
} from "lucide-react";
import { getGrowthMeta, useDemoStore } from "@/store/useDemoStore";
import { HealthTaskList } from "./HealthTasks";

interface CheckinMetric {
  id: string;
  label: string;
  value: string;
  note: string;
  progress: number;
  icon: LucideIcon;
  tone: "blue" | "mint" | "lavender" | "peach" | "sun" | "leaf";
}

const greetingForHour = (hour: number) => {
  if (hour < 11) return "早上好";
  if (hour < 14) return "中午好";
  if (hour < 18) return "下午好";
  return "晚上好";
};

export function DayHome() {
  const {
    user,
    streakDays,
    trustedDays,
    growthValue,
    tasks,
    setActiveTab,
    showToast,
  } = useDemoStore();
  const completed = tasks.filter((task) => task.completed).length;
  const todayProgress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  const growth = getGrowthMeta(growthValue);
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const hydrateTask = tasks.find((task) => task.id === "hydrate");
  const teaTask = tasks.find((task) => task.id === "tea");
  const moveTask = tasks.find((task) => task.id === "move");
  const sleepTask = tasks.find((task) => task.id === "sleep");

  const metrics: CheckinMetric[] = [
    {
      id: "hydrate",
      label: "今日补水",
      value: hydrateTask?.completed ? "已完成" : "待打卡",
      note: hydrateTask?.completed ? "露水已收下" : "先喝一杯温水",
      progress: hydrateTask?.completed ? 100 : 35,
      icon: Droplets,
      tone: "blue",
    },
    {
      id: "tea",
      label: "今日喝茶",
      value: teaTask?.completed ? "已完成" : "待打卡",
      note: teaTask?.completed ? "茶香已收下" : "泡一杯喜欢的茶",
      progress: teaTask?.completed ? 100 : 24,
      icon: Coffee,
      tone: "peach",
    },
    {
      id: "move",
      label: "今日活动",
      value: moveTask?.completed ? "已完成" : "10 分钟",
      note: moveTask?.completed ? "阳光已收下" : "轻轻走一走",
      progress: moveTask?.completed ? 100 : 28,
      icon: Footprints,
      tone: "mint",
    },
    {
      id: "sleep",
      label: "今晚早睡",
      value: sleepTask?.completed ? "已完成" : "待打卡",
      note: sleepTask?.completed ? "今晚早点休息" : "22:30 前准备睡觉",
      progress: sleepTask?.completed ? 100 : 16,
      icon: MoonStar,
      tone: "lavender",
    },
    {
      id: "streak",
      label: "连续陪伴",
      value: `${streakDays} 天`,
      note: "认真生活有回声",
      progress: Math.min(100, Math.max(12, (streakDays / 30) * 100)),
      icon: Flame,
      tone: "sun",
    },
    {
      id: "growth",
      label: "茶苗成长",
      value: growth.plantStage.name,
      note: `${growthValue} 点成长值`,
      progress: Math.min(100, Math.max(14, todayProgress)),
      icon: Sprout,
      tone: "leaf",
    },
  ];

  const scrollToTasks = () => {
    document.getElementById("today-tasks")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="page day-home tea-checkin-page page-enter">
      <header className="tea-checkin-header">
        <div className="tea-checkin-profile">
          <span className="tea-checkin-avatar" aria-hidden="true">
            <Image
              src={`${basePath}/tea-seedling-mascot.png`}
              alt=""
              width={74}
              height={74}
              priority
              unoptimized
            />
          </span>
          <div>
            <strong>{user.name}</strong>
            <span>茶苗陪伴第 {streakDays} 天</span>
          </div>
        </div>
        <div className="tea-checkin-header-actions">
          <button type="button" aria-label="查看提醒设置" onClick={() => setActiveTab("profile")}>
            <Bell size={17} />
            <i />
          </button>
          <button type="button" aria-label="前往今日打卡" onClick={scrollToTasks}>
            <Sprout size={18} />
          </button>
        </div>
      </header>

      <form
        className="tea-checkin-search"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          showToast("搜索入口为界面演示，习惯与茶知识检索尚未接入");
        }}
      >
        <Search size={17} aria-hidden="true" />
        <input aria-label="搜索习惯、任务或茶知识" placeholder="搜索习惯、任务或茶知识" />
        <button type="submit">搜索</button>
      </form>

      <section className="tea-growth-hero" aria-labelledby="tea-growth-greeting">
        <div className="tea-growth-hero-copy">
          <p className="tea-growth-kicker">
            <span />
            茶苗成长助手
          </p>
          <h1 id="tea-growth-greeting">
            {greetingForHour(new Date().getHours())}，
            <br />
            {user.name}
          </h1>
          <p className="tea-growth-subtitle">
            今天的每一个小习惯，都在给茶苗补充养分。
            <strong>它刚刚又长高了一点。</strong>
          </p>
          <article className="tea-growth-score">
            <div>
              <span>今日成长进度</span>
              <strong>
                {todayProgress}
                <small>%</small>
              </strong>
              <p>
                <Sparkles size={11} />
                {completed === tasks.length ? "今日已完成" : `${completed} 项习惯已点亮`}
              </p>
            </div>
            <button type="button" onClick={scrollToTasks}>
              {completed === tasks.length ? <Check size={14} /> : <Sparkles size={14} />}
              {completed === tasks.length ? "打卡完成" : "和我打卡"}
            </button>
          </article>
        </div>

        <div className="tea-growth-mascot" aria-label="正在成长的茶苗小伙伴">
          <span className="tea-growth-sun" />
          <span className="tea-growth-hill tea-growth-hill-back" />
          <span className="tea-growth-hill tea-growth-hill-front" />
          <span className="tea-growth-mist" />
          <Image
            className="tea-growth-mascot-image"
            src={`${basePath}/tea-seedling-mascot.png`}
            alt="长着三片嫩叶、住在花盆里的可爱茶苗"
            width={720}
            height={720}
            priority
            unoptimized
          />
          <div className="tea-growth-tools">
            <button type="button" onClick={() => setActiveTab("garden")}>
              <Map size={14} />
              茶园
            </button>
            <button
              type="button"
              onClick={() =>
                document.getElementById("checkin-overview")?.scrollIntoView({ behavior: "smooth" })
              }
            >
              <ClipboardCheck size={14} />
              数据
            </button>
          </div>
          <div className="tea-growth-mood">
            <SunMedium size={14} />
            <span>
              今日心情
              <strong>阳光正好</strong>
            </span>
            <Leaf size={12} fill="currentColor" />
          </div>
        </div>
      </section>

      <div className="tea-checkin-content">
        <section className="tea-checkin-section" id="checkin-overview" aria-labelledby="overview-title">
          <div className="tea-checkin-section-heading">
            <div>
              <span>Today&apos;s nourishment</span>
              <h2 id="overview-title">今日打卡概览</h2>
            </div>
            <p>{tasks.length} 项习惯 · 已完成 {completed} 项</p>
          </div>
          <div className="tea-checkin-overview">
            {metrics.map((metric) => {
              const Icon = metric.icon;
              return (
                <article className={`tea-metric-card tone-${metric.tone}`} key={metric.id}>
                  <div className="tea-metric-top">
                    <span>
                      <Icon size={18} />
                    </span>
                    {metric.progress === 100 && (
                      <i aria-label="已完成">
                        <Check size={11} />
                      </i>
                    )}
                  </div>
                  <p>{metric.label}</p>
                  <strong>{metric.value}</strong>
                  <div className="tea-metric-progress">
                    <span>
                      <i style={{ width: `${metric.progress}%` }} />
                    </span>
                    <small>{metric.note}</small>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="tea-checkin-section" id="today-tasks" aria-labelledby="today-tasks-title">
          <div className="tea-checkin-section-heading">
            <div>
              <span>Small steps</span>
              <h2 id="today-tasks-title">今日任务</h2>
            </div>
            <p className="tea-task-summary">
              <strong>{completed}/{tasks.length}</strong>
              <span>已完成</span>
            </p>
          </div>
          <HealthTaskList />
        </section>

        <section className="tea-checkin-section" aria-labelledby="growth-reward-title">
          <div className="tea-checkin-section-heading">
            <div>
              <span>Grow &amp; harvest</span>
              <h2 id="growth-reward-title">成长奖励</h2>
            </div>
            <p>下一份心意正在靠近</p>
          </div>
          <article className="tea-growth-reward">
            <div className="tea-growth-reward-copy">
              <span>
                <Gift size={14} />
                小茶灵成长礼
              </span>
              <h3>坚持打卡，收获茶叶与好礼</h3>
              <p>可信成长日会继续保留，现有奖励资格与茶园记录不会因界面替换而改变。</p>
              <div className="tea-reward-progress">
                <span>
                  <i style={{ width: `${Math.min(100, (trustedDays / 60) * 100)}%` }} />
                </span>
                <small>已积累 {trustedDays} 个可信成长日</small>
              </div>
              <button type="button" onClick={() => setActiveTab("garden")}>
                查看成长奖励
              </button>
            </div>
            <div className="tea-gift-visual" aria-hidden="true">
              <i />
              <span>
                <Leaf size={30} fill="currentColor" />
              </span>
            </div>
          </article>
        </section>
      </div>
    </div>
  );
}
