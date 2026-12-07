"use client";

import { Armchair, Flame, MessageCircle, MoonStar, Sparkles } from "lucide-react";
import { useState } from "react";
import { useDemoStore } from "@/store/useDemoStore";
import { XiaochalingAvatar } from "../XiaochalingAvatar";
import { CommunityFeed, PostComposer } from "./CommunityFeed";
import { TeaTableList, TeaTableRoom } from "./TeaTables";

export function NightTeahouse() {
  const { currentRoomId } = useDemoStore();
  const [view, setView] = useState<"feed" | "tables">("feed");
  if (currentRoomId) return <TeaTableRoom tableId={currentRoomId} />;
  return (
    <div className="page night-page page-enter">
      <header className="night-welcome">
        <div><span className="eyebrow"><MoonStar size={13}/> 深夜茶馆 · 暖灯已亮</span><h1>夜深了，来茶馆坐一会儿吧。</h1><p>这里不催你完成任务，只想听听你今天过得怎么样。</p><div className="night-slogan"><Flame size={14}/>白天陪你成长，夜晚陪你聊聊。</div></div>
        <div className="night-companion"><span className="hanging-lamp"/><XiaochalingAvatar size="medium" night /></div>
      </header>
      <nav className="night-tabs" aria-label="茶馆内容切换"><button className={view === "feed" ? "active" : ""} onClick={() => setView("feed")}><MessageCircle size={17}/>茶馆动态</button><button className={view === "tables" ? "active" : ""} onClick={() => setView("tables")}><Armchair size={17}/>今夜茶桌</button></nav>
      {view === "feed" ? <><PostComposer/><CommunityFeed/></> : <TeaTableList/>}
      <p className="night-footer"><Sparkles size={13}/>不是为了让用户多打一次卡，而是陪用户把日子过得更好一点。</p>
    </div>
  );
}
