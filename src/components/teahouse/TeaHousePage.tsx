"use client";

import {
  Armchair,
  BookOpen,
  CheckCircle2,
  Heart,
  MessageCircle,
  Sparkles,
  Sprout,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useDemoStore } from "@/store/useDemoStore";
import { CommunityFeed, PostComposer } from "../night/CommunityFeed";
import { TeaTableList, TeaTableRoom } from "../night/TeaTables";

export function TeaHousePage() {
  const store = useDemoStore();
  const [view, setView] = useState<"feed" | "tables">("feed");
  const completed = store.tasks.filter((task) => task.completed).length;

  if (store.currentRoomId) return <TeaTableRoom tableId={store.currentRoomId} />;

  return (
    <div className="page sunny-teahouse page-enter">
      <header className="sunny-teahouse-hero">
        <Image
          src="/community/teahouse-hero.png"
          alt="阳光茶馆里，小茶灵守着一桌清茶"
          fill
          priority
          sizes="(max-width: 760px) 100vw, 900px"
        />
        <span className="sunny-teahouse-wash" />
        <div className="sunny-teahouse-copy">
          <span className="eyebrow">小茶灵社区茶馆</span>
          <h1>坐下来，喝杯茶，<br />聊聊认真生活的小事。</h1>
          <p>这里有健康知识、茶友分享与温柔回应。所有社区内容均为比赛演示数据。</p>
        </div>
        <div className="sunny-teahouse-stats">
          <span><CheckCircle2 size={16} /><b>{completed}/4</b><small>今日打卡</small></span>
          <span><Sprout size={16} /><b>{store.growthValue}</b><small>成长值</small></span>
          <span><Heart size={16} /><b>{store.posts.filter((post) => post.liked).length}</b><small>我的点赞</small></span>
        </div>
      </header>

      <section className="teahouse-quick-grid">
        <Link href="/check-in"><span><CheckCircle2 size={22} /></span><strong>热门打卡</strong><small>同步今日进度</small></Link>
        <Link href="/knowledge"><span><BookOpen size={22} /></span><strong>健康知识</strong><small>今天读三分钟</small></Link>
        <button type="button" onClick={() => setView("tables")}><span><Armchair size={22} /></span><strong>主题茶桌</strong><small>围炉慢慢聊</small></button>
        <Link href="/profile"><span><MessageCircle size={22} /></span><strong>我的记录</strong><small>帖子与回应</small></Link>
      </section>

      <Link className="teahouse-knowledge-poster" href="/knowledge">
        <Image src="/community/morning-tea.png" alt="" fill sizes="(max-width: 760px) 100vw, 360px" />
        <span />
        <div>
          <small>今日健康小笺</small>
          <h2>一杯水，也可以喝得从容</h2>
          <p>少量、分次，把水放在看得见的地方。</p>
          <b>阅读全文 <Sparkles size={14} /></b>
        </div>
      </Link>

      <nav className="teahouse-tabs" aria-label="茶馆内容切换">
        <button className={view === "feed" ? "active" : ""} onClick={() => setView("feed")}><MessageCircle size={17} />茶友动态</button>
        <button className={view === "tables" ? "active" : ""} onClick={() => setView("tables")}><Armchair size={17} />主题茶桌</button>
      </nav>

      {view === "feed" ? <><PostComposer /><CommunityFeed /></> : <TeaTableList />}
      <p className="teahouse-footer"><Sprout size={14} />白天照顾自己，也在茶馆里彼此照亮。</p>
    </div>
  );
}
