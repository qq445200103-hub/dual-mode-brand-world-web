"use client";

import { Award, BookOpen, ChevronRight, Leaf } from "lucide-react";
import Link from "next/link";
import { useDemoStore, getGrowthMeta } from "@/store/useDemoStore";
import { DesktopSidebar, MobileNavigation } from "./Navigation";
import { DayHome } from "./day/DayHome";
import { TeaGardenPage } from "./day/TeaGarden";
import { KnowledgePage } from "./knowledge/KnowledgePage";
import { LifeHub } from "./life/LifeHub";
import { TeaHousePage } from "./teahouse/TeaHousePage";
import { TeaServicePage, WorkWorldPage } from "./portals/WorldPortals";
import { ProfilePage } from "./profile/ProfilePage";
import { Modal } from "./ui/Modal";

export function AppShell() {
  const store = useDemoStore();
  const meta = getGrowthMeta(store.growthValue);
  const completed = store.tasks.filter((task) => task.completed).length;

  const content =
    store.activeTab === "life" ? <LifeHub /> :
    store.activeTab === "today" ? <DayHome /> :
    store.activeTab === "garden" ? <TeaGardenPage /> :
    store.activeTab === "knowledge" ? <KnowledgePage /> :
    store.activeTab === "teahouse" ? <TeaHousePage /> :
    store.activeTab === "work" ? <WorkWorldPage /> :
    store.activeTab === "tea" ? <TeaServicePage /> :
    <ProfilePage />;

  return (
    <main className={`app-root theme-${store.theme}`}>
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <div className="mobile-topbar">
        <Link className="brand-lockup brand-home" href="/" aria-label="返回工作与生活首页"><span className="brand-seal"><Leaf size={17} /></span><div><strong>小茶灵</strong><small>每日陪伴</small></div></Link>
        <span className="mobile-day-status">{completed}/4 今日打卡</span>
      </div>
      <div className="app-layout">
        <DesktopSidebar />
        <section className="main-stage">{content}</section>
        <aside className="right-rail">
          {store.activeTab !== "teahouse" ? (
            <>
              <section className="rail-card growth-rail">
                <span className="eyebrow">今日成长</span>
                <div className="growth-orbit"><strong>{store.growthValue}</strong><span>成长值</span></div>
                <h3>{meta.level.name}</h3>
                <p>距「{meta.nextLevel.name}」还差 {Math.max(0, meta.nextLevel.threshold - store.growthValue)} 点</p>
                <div className="thin-progress"><i style={{ width: `${Math.min(100, ((store.growthValue - meta.level.threshold) / Math.max(1, meta.nextLevel.threshold - meta.level.threshold)) * 100)}%` }} /></div>
                <div className="rail-stats"><span><b>{completed}/3</b>今日承诺</span><span><b>{store.trustedDays}</b>可信成长日</span></div>
              </section>
              <button className="rail-card article-peek" onClick={() => store.setActiveTab("knowledge")}>
                <span className="eyebrow"><BookOpen size={13} /> 今日一读</span><h3>{store.article.title}</h3><p>{store.article.summary}</p><span className="text-link">读 3 分钟 <ChevronRight size={15} /></span>
              </button>
              <button className="rail-card reward-peek" onClick={() => store.setActiveTab("garden")}><Award size={22} /><div><span>下一份真实茶礼</span><strong>还差 4 个可信成长日</strong></div><ChevronRight size={17} /></button>
            </>
          ) : (
            <>
              <section className="rail-card night-note"><span className="lantern-mini" /><span className="eyebrow">茶馆小笺</span><h3>认真生活的小事，也值得被看见。</h3><p>在明亮茶馆里分享、回应，也可以只是安静坐一会儿。</p></section>
              <section className="rail-card online-card"><span className="eyebrow">茶馆此刻</span><div><strong>{store.posts.length}</strong><span>条茶友动态</span></div><p>所有人数与内容均为比赛演示数据。</p></section>
              <button className="rail-card tea-mail-peek" onClick={() => store.setActiveTab("profile")}><span className="mail-mark">茶信</span><div><strong>阿禾</strong><p>下次茶桌再见。</p></div><i>1</i></button>
            </>
          )}
        </aside>
      </div>
      <MobileNavigation />
      {store.toast && <div className="toast" role="status"><Leaf size={15} />{store.toast.message}</div>}
      <Modal open={Boolean(store.levelUp)} onClose={store.clearLevelUp} title="一片新叶，刚刚舒展开来" eyebrow="茶文化等级成长" size="small">
        {store.levelUp && <div className="level-up-content"><div className="level-leaf"><Leaf size={40} /></div><p>恭喜你，从「{store.levelUp.from}」成长为</p><h3>{store.levelUp.to}</h3><blockquote>这不是升级数字，而是你认真照顾自己的证明。</blockquote><button className="primary-button" onClick={store.clearLevelUp}>收下这片新叶</button></div>}
      </Modal>
    </main>
  );
}
