import {
  Bot,
  Coffee,
  Dumbbell,
  HeartHandshake,
  MessagesSquare,
  Palette,
  PenLine,
  Sprout,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type WorldMode = "default" | "work" | "life";
export type WorldSide = Exclude<WorldMode, "default">;

export interface WorldEntry {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  external?: boolean;
}

export const worldImages: Record<WorldMode, string> = {
  default: "/xiaochaling-home/首页.png",
  work: "/xiaochaling-home/工作世界.png",
  life: "/xiaochaling-home/生活世界.png",
};

export const workWorldEntries: WorldEntry[] = [
  {
    title: "老板AI助手",
    description: "进入老板经营规划与今日交付。",
    href: "https://example.com/boss?view=planning",
    icon: Bot,
    external: true,
  },
  {
    title: "文字工作台",
    description: "文案、脚本与方案，继续使用现有正式服务。",
    href: "https://text.example.com",
    icon: PenLine,
    external: true,
  },
  {
    title: "画板工作台",
    description: "海报、包装与宣传图，连接现有画板服务。",
    href: "https://canvas.example.com",
    icon: Palette,
    external: true,
  },
  {
    title: "茶企品牌服务",
    description: "品牌故事、茶园与 AI 选茶的统一入口。",
    href: "/tea",
    icon: Sprout,
  },
];

export const lifeWorldEntries: WorldEntry[] = [
  {
    title: "生活世界总览",
    description: "先看看今天的状态，再决定从哪里开始。",
    href: "/life",
    icon: Coffee,
  },
  {
    title: "健康打卡",
    description: "记录今天的喝水、运动和作息。",
    href: "/check-in",
    icon: Dumbbell,
  },
  {
    title: "茶苗养成",
    description: "照顾你的专属小茶苗，慢慢长大。",
    href: "/tea-seedling",
    icon: Sprout,
  },
  {
    title: "社区茶馆",
    description: "分享、评论、点赞，也可以安静坐一会儿。",
    href: "/tea-house",
    icon: HeartHandshake,
  },
];

export const worldLabels: Record<WorldSide, { title: string; hint: string; icon: LucideIcon }> = {
  work: { title: "工作世界", hint: "创作 · 经营 · 灵感", icon: MessagesSquare },
  life: { title: "生活世界", hint: "茶香 · 成长 · 相遇", icon: Coffee },
};
