"use client";

import { Award, Ban, Bell, ChevronRight, Gift, Leaf, Mail, MessageCircle, RotateCcw, Settings2, Shield, ShieldAlert, Sprout, UserRound } from "lucide-react";
import { useState } from "react";
import { getGrowthMeta, useDemoStore } from "@/store/useDemoStore";
import { XiaochalingAvatar } from "../XiaochalingAvatar";
import { Modal } from "../ui/Modal";

export function ProfilePage() {
  const store = useDemoStore();
  const meta = getGrowthMeta(store.growthValue);
  const [mailOpen, setMailOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const minePosts = store.posts.filter((post) => post.mine);
  const myComments = store.posts.flatMap((post) => post.comments).filter((comment) => comment.mine);
  const likedPosts = store.posts.filter((post) => post.liked);

  return (
    <div className="page profile-page page-enter">
      <header className="profile-hero">
        <div className="profile-avatar"><XiaochalingAvatar size="medium" /></div>
        <div><span className="eyebrow"><UserRound size={13}/> 我的陪伴档案</span><h1>{store.user.name}，欢迎回来。</h1><p>成长不需要从零开始，我们今天继续就好。</p></div>
        <span className="profile-level"><Leaf size={18}/>{meta.level.name}</span>
      </header>

      <section className="profile-stats">
        <div><strong>{store.growthValue}</strong><span>成长值</span></div>
        <div><strong>{store.streakDays}</strong><span>连续打卡天数</span></div>
        <div><strong>{store.trustedDays}</strong><span>可信成长日</span></div>
        <div><strong>{store.tasks.filter((task) => task.completed).length}/4</strong><span>今日打卡</span></div>
      </section>

      <section className="profile-community-records">
        <div className="card-title"><span><MessageCircle size={18}/>我的茶馆记录</span></div>
        <div className="community-record-stats">
          <div><strong>{minePosts.length}</strong><span>发布</span></div>
          <div><strong>{myComments.length}</strong><span>评论</span></div>
          <div><strong>{likedPosts.length}</strong><span>点赞</span></div>
        </div>
        {minePosts.length ? (
          <div className="mine-post-list">
            {minePosts.slice(0, 3).map((post) => <article key={post.id}><small>{post.createdAt} · #{post.mood}</small><p>{post.content}</p><span>{post.likes} 赞 · {post.comments.length} 条评论</span></article>)}
          </div>
        ) : <p className="profile-empty-copy">还没有发布记录。去茶馆分享一件今天值得记住的小事吧。</p>}
      </section>

      <div className="profile-grid">
        <section className="profile-card badges-card">
          <div className="card-title"><span><Award size={18}/>我的茶文化印记</span><button onClick={() => store.setActiveTab("garden")}>查看成长 <ChevronRight size={15}/></button></div>
          <div className="badge-row"><div className="badge earned"><span><Sprout size={23}/></span><strong>七日新芽</strong><small>已获得</small></div><div className="badge earned"><span><Leaf size={23}/></span><strong>认真生活</strong><small>已获得</small></div><div className="badge"><span><Award size={23}/></span><strong>三十日陪伴</strong><small>继续积累</small></div></div>
        </section>
        <section className="profile-card settings-card">
          <div className="card-title"><span><Settings2 size={18}/>设置与未来能力</span></div>
          <button onClick={() => setMailOpen(true)}><span className="setting-icon mail"><Mail size={18}/><i>1</i></span><div><strong>茶信</strong><small>社区验证后的私聊预览</small></div><ChevronRight size={17}/></button>
          <button onClick={() => store.showToast("所有提醒均为站内模拟，未接入系统推送")}><span className="setting-icon"><Bell size={18}/></span><div><strong>提醒设置</strong><small>{store.tasks.filter((task) => task.reminder.enabled).length} 个模拟提醒已开启</small></div><ChevronRight size={17}/></button>
          <button onClick={() => setGiftOpen(true)}><span className="setting-icon"><Gift size={18}/></span><div><strong>茶礼与体验</strong><small>低调预留，演示版不接支付</small></div><ChevronRight size={17}/></button>
          <button onClick={() => store.showToast("隐私与屏蔽能力已在数据层预留")}><span className="setting-icon"><Shield size={18}/></span><div><strong>隐私与安全</strong><small>屏蔽、举报和内容审核预留</small></div><ChevronRight size={17}/></button>
        </section>
      </div>

      <details className="demo-settings demo-tools">
        <summary>演示工具</summary>
        <div><span className="eyebrow">开发与比赛演示</span><h2>把故事重新放回最佳起点</h2><p>仅清除本浏览器中的本地演示进度。</p></div>
        <button onClick={() => setResetOpen(true)}><RotateCcw size={17}/>重置演示数据</button>
      </details>

      <TeaMailPreview open={mailOpen} onClose={() => setMailOpen(false)}/>
      <Modal open={resetOpen} onClose={() => setResetOpen(false)} title="重置比赛演示数据？" eyebrow="仅清除本设备的模拟进度" size="small"><div className="reset-dialog"><RotateCcw size={32}/><p>任务、茶苗、社区互动和聊天消息会恢复到最适合展示的初始状态。</p><div><button className="secondary-button" onClick={() => setResetOpen(false)}>暂不重置</button><button className="danger-button" onClick={() => { store.resetDemo(); setResetOpen(false); }}>确认重置</button></div></div></Modal>
      <Modal open={giftOpen} onClose={() => setGiftOpen(false)} title="茶礼与体验" eyebrow="克制的商业化能力预留" size="small"><div className="gift-preview"><Gift size={34}/><h3>把真实茶产业放在陪伴之后</h3><p>未来可展示活动茶礼、线上品茶会与茶园体验报名。演示版不接商品、支付、库存或订单。</p><button className="primary-button" onClick={() => setGiftOpen(false)}>了解预留方向</button></div></Modal>
    </div>
  );
}

export function TeaMailPreview({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { conversations, showToast } = useDemoStore();
  const conversation = conversations[0];
  const [content, setContent] = useState("");
  return <Modal open={open} onClose={onClose} title="茶信" eyebrow="未来私聊能力预览" size="medium"><div className="tea-mail-preview"><div className="mail-notice"><ShieldAlert size={17}/><p><strong>私聊功能将在社区验证后开放</strong><span>暂不提供用户搜索或陌生人私信，优先验证社区安全。</span></p></div><div className="mail-layout"><aside><span>最近联系人</span><button className="active"><i>{conversation.avatarText}</i><div><strong>{conversation.contact}</strong><small>下次茶桌再见。</small></div><b>{conversation.unread}</b></button></aside><section><header><div><strong>{conversation.contact}</strong><span>来自同一张茶桌</span></div><button aria-label="屏蔽与举报" onClick={() => showToast("屏蔽用户与举报用户接口已预留")}><Ban size={16}/></button></header><div className="mail-messages">{conversation.messages.map((message) => <div key={message.id} className={message.mine ? "mine" : ""}><small>{message.sender} · {message.createdAt}</small><p>{message.content}</p></div>)}</div><div className="mail-input"><input value={content} onChange={(event) => setContent(event.target.value)} placeholder="发送界面预览（不会真实发送）"/><button onClick={() => { if (!content.trim()) return; showToast("茶信发送仅为界面预览，未真实发送"); setContent(""); }}><MessageCircle size={16}/>预览发送</button></div></section></div><footer><Shield size={14}/>会话、消息、已读状态、屏蔽与举报数据类型均已预留。</footer></div></Modal>;
}
