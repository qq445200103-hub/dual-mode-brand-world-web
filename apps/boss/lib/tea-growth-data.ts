export type CheckinTone = "mint" | "blue" | "lavender" | "peach" | "sun" | "leaf";

export interface CheckinMetric {
  id: string;
  label: string;
  value: string;
  note: string;
  progress: number;
  icon: "water" | "walk" | "tea" | "sleep" | "streak" | "sprout";
  tone: CheckinTone;
}

export interface DailyTask {
  id: string;
  label: string;
  target: string;
  title: string;
  time: string;
  reward: string;
  icon: "water" | "walk" | "tea" | "sleep";
  completed: boolean;
}

export const teaGrowthData = {
  user: {
    name: "小乖",
    companionDays: 28,
    greeting: "中午好，小乖",
    growthValue: 100,
    growthState: "状态良好",
  },
  plant: {
    level: 12,
    stage: "幼苗期",
    growthPoints: 1250,
    nextLevelPoints: 1600,
    message: "小茶灵陪你成长中～",
  },
  checkins: [
    {
      id: "water",
      label: "今日喝水",
      value: "6/8 杯",
      note: "还差 2 杯",
      progress: 75,
      icon: "water",
      tone: "blue",
    },
    {
      id: "exercise",
      label: "今日运动",
      value: "30 分钟",
      note: "已达成目标",
      progress: 100,
      icon: "walk",
      tone: "mint",
    },
    {
      id: "tea",
      label: "今日喝茶",
      value: "1 泡",
      note: "清香正好",
      progress: 66,
      icon: "tea",
      tone: "peach",
    },
    {
      id: "sleep",
      label: "早睡打卡",
      value: "已完成",
      note: "昨晚 22:18",
      progress: 100,
      icon: "sleep",
      tone: "lavender",
    },
    {
      id: "streak",
      label: "连续打卡",
      value: "28 天",
      note: "超过 92% 茶友",
      progress: 80,
      icon: "streak",
      tone: "sun",
    },
    {
      id: "growth",
      label: "茶苗成长",
      value: "发芽期",
      note: "距展叶还有 4 天",
      progress: 72,
      icon: "sprout",
      tone: "leaf",
    },
  ] satisfies CheckinMetric[],
  tasks: [
    {
      id: "warm-water",
      label: "喝水",
      target: "8 杯",
      title: "喝一杯温水",
      time: "起床后",
      reward: "+5 成长值",
      icon: "water",
      completed: true,
    },
    {
      id: "short-walk",
      label: "运动",
      target: "30 分钟",
      title: "散步 10 分钟",
      time: "午后",
      reward: "+10 成长值",
      icon: "walk",
      completed: true,
    },
    {
      id: "early-sleep",
      label: "早睡",
      target: "22:30 前",
      title: "22:30 前睡觉",
      time: "今晚",
      reward: "+12 成长值",
      icon: "sleep",
      completed: false,
    },
    {
      id: "first-tea",
      label: "喝茶",
      target: "1 杯",
      title: "泡今天的第一杯茶",
      time: "14:00 前",
      reward: "+8 成长值",
      icon: "tea",
      completed: true,
    },
  ] satisfies DailyTask[],
  reward: {
    title: "坚持打卡，收获茶叶与好礼",
    description: "累计打卡 60 天可领取龙井新茶礼盒",
    currentDays: 28,
    targetDays: 60,
  },
} as const;
