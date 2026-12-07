"use client";

import { ArrowLeft, Armchair, Flag, MessageCircle, MoreHorizontal, Send, Smile, Sparkles, UsersRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useDemoStore } from "@/store/useDemoStore";

export function TeaTableList() {
  const { tables, joinTable } = useDemoStore();
  return <section className="tea-tables"><div className="tables-intro"><span className="eyebrow"><Armchair size={13}/> 今夜茶桌</span><h2>找一张合适的桌子，坐下来。</h2><p>人数与主持互动均为比赛演示，未来由实时聊天服务承接。</p></div><div className="table-grid">{tables.map((table, index) => <article className={table.id === "founders" ? "featured" : ""} key={table.id}><span className="table-index">0{index + 1}</span><div className="table-online"><i/>{table.online} 人在线</div><h3>{table.title}</h3><p>{table.description}</p><blockquote>“{table.question}”</blockquote><footer><span>主持人 · {table.host}</span><button onClick={() => joinTable(table.id)}>入座 <Armchair size={16}/></button></footer></article>)}</div></section>;
}

export function TeaTableRoom({ tableId }: { tableId: string }) {
  const { tables, leaveTable, sendChat, showToast } = useDemoStore();
  const table = tables.find((item) => item.id === tableId);
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }); }, [table?.messages.length]);
  if (!table) return null;
  const submit = async () => { if (!content.trim() || sending) return; const message = content.trim(); setContent(""); setSending(true); await sendChat(table.id, message); setSending(false); };
  return <div className="page room-page page-enter"><header className="room-header"><button onClick={leaveTable}><ArrowLeft size={19}/><span>离开茶桌</span></button><div><span className="eyebrow">今夜茶桌 · 模拟聊天室</span><h1>{table.title}</h1><p><i/>{table.online} 人在线 · 小茶灵正在主持</p></div><button className="room-more" aria-label="茶桌更多操作" onClick={() => showToast("举报与离开入口已预留")}><MoreHorizontal size={20}/></button></header><section className="room-question"><Sparkles size={17}/><span>正在讨论</span><strong>{table.question}</strong></section><div className="chat-window" ref={listRef}><div className="system-message">你已来到「{table.title}」。请尊重彼此，不必给出标准答案。</div>{table.messages.length === 0 && <div className="chat-empty"><MessageCircle size={28}/><strong>桌上刚添好茶</strong><span>说一句话，小茶灵会温柔回应。</span></div>}{table.messages.map((message) => <div key={message.id} className={`chat-message ${message.mine ? "mine" : ""} ${message.host ? "host" : ""}`}><span className="chat-avatar">{message.host ? "灵" : message.mine ? "我" : message.sender.slice(0, 1)}</span><div><small>{message.sender} · {message.createdAt}</small><p>{message.content}</p>{!message.mine && <button aria-label="举报消息" onClick={() => showToast("已进入模拟举报流程")}><Flag size={12}/></button>}</div></div>)}</div><div className="chat-composer"><button aria-label="选择表情" onClick={() => setContent((value) => `${value} 🍵`)}><Smile size={19}/></button><input value={content} onChange={(event) => setContent(event.target.value)} onKeyDown={(event) => event.key === "Enter" && submit()} placeholder="说点什么，不必很完整……"/><button className="send-chat" onClick={submit} disabled={!content.trim() || sending}>{sending ? "等待回应" : <><Send size={17}/>发送</>}</button></div><footer className="room-safety"><UsersRound size={14}/>实时人数、聊天与主持回复均为比赛演示；未来接入社区审核和实时服务。</footer></div>;
}
