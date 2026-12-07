"use client";

import {
  ArrowUpRight,
  Check,
  Coffee,
  Droplets,
  Footprints,
  MessageCircle,
  MoonStar,
  Sprout,
} from "lucide-react";
import Link from "next/link";
import { getGrowthMeta, useDemoStore } from "@/store/useDemoStore";

const taskMeta = [
  { id: "hydrate", label: "喝水", icon: Droplets },
  { id: "tea", label: "喝茶", icon: Coffee },
  { id: "move", label: "运动", icon: Footprints },
  { id: "sleep", label: "早睡", icon: MoonStar },
] as const;

export function LifeHub() {
  const store = useDemoStore();
  const growth = getGrowthMeta(store.growthValue);
  const completed = store.tasks.filter((task) => task.completed).length;

  return (
    <div className="page life-hub page-enter">
      <header className="life-hub-hero">
        <div>
          <span className="eyebrow">生活世界 · 今日陪伴</span>
          <h1>把今天过好一点，<br />茶苗就会长大一点。</h1>
          <p>从四件小事出发：喝水、喝茶、动一动、早点睡。每一次完成都会同步到茶苗和个人档案。</p>
          <Link href="/check-in">开始今日打卡 <ArrowUpRight size={17} /></Link>
        </div>
        <div className="life-orbit" aria-label={`今日已完成 ${completed} 项`}>
          <span><Sprout size={36} /></span>
          <strong>{completed}<small>/4</small></strong>
          <p>今日小事</p>
        </div>
      </header>

      <section className="life-status-strip" aria-label="今日打卡状态">
        {taskMeta.map(({ id, label, icon: Icon }) => {
          const done = store.tasks.find((task) => task.id === id)?.completed;
          return (
            <div className={done ? "is-done" : ""} key={id}>
              <span>{done ? <Check size={16} /> : <Icon size={17} />}</span>
              <strong>{label}</strong>
              <small>{done ? "已完成" : "待打卡"}</small>
            </div>
          );
        })}
      </section>

      <section className="life-route-grid">
        <Link className="life-route-card life-route-checkin" href="/check-in">
          <span><Droplets size={24} /></span>
          <small>01 · 健康打卡</small>
          <h2>完成四个今日小习惯</h2>
          <p>{completed === 4 ? "今天已经全部完成，给自己一个拥抱。" : `已完成 ${completed} 项，还可以继续点亮 ${4 - completed} 项。`}</p>
          <b>去打卡 <ArrowUpRight size={15} /></b>
        </Link>
        <Link className="life-route-card life-route-seedling" href="/tea-seedling">
          <span><Sprout size={24} /></span>
          <small>02 · 茶苗养成</small>
          <h2>{growth.plantStage.name}</h2>
          <p>{store.growthValue} 点成长值，所有打卡与照料都集中记录在这里。</p>
          <b>看茶苗 <ArrowUpRight size={15} /></b>
        </Link>
        <Link className="life-route-card life-route-house" href="/tea-house">
          <span><MessageCircle size={24} /></span>
          <small>03 · 社区茶馆</small>
          <h2>分享一件认真生活的小事</h2>
          <p>{store.posts.length} 条茶友动态，发布、评论与点赞会同步到“我的”。</p>
          <b>进茶馆 <ArrowUpRight size={15} /></b>
        </Link>
      </section>
    </div>
  );
}
