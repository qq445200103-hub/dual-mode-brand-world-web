"use client";

import { Bookmark, ChevronDown, Flag, Heart, LoaderCircle, MessageCircle, MoreHorizontal, PenLine, RefreshCw, Send, Smile, Trash2, UserRound } from "lucide-react";
import { useState } from "react";
import { useDemoStore } from "@/store/useDemoStore";
import type { CommunityPost } from "@/types";
import { Modal } from "../ui/Modal";

const moods = ["一点点骄傲", "平静", "松了一口气", "慢慢来"];

export function PostComposer() {
  const { publishPost } = useDemoStore();
  const [content, setContent] = useState("");
  const [mood, setMood] = useState(moods[0]);
  const [anonymous, setAnonymous] = useState(false);
  const submit = () => { if (!content.trim()) return; publishPost(content.trim(), mood, anonymous); setContent(""); };
  return <section className="tonight-prompt"><div className="prompt-number">今日一问</div><h2>今天，有哪一件小事值得你为自己高兴？</h2><textarea value={content} onChange={(event) => setContent(event.target.value)} maxLength={160} placeholder="写下一句话，和茶友分享此刻……"/><div className="composer-footer"><div className="composer-options"><label><UserRound size={15}/><input type="checkbox" checked={anonymous} onChange={(event) => setAnonymous(event.target.checked)}/><i/>{anonymous ? "匿名发布" : "使用昵称"}</label><div className="mood-select"><Smile size={15}/><select value={mood} onChange={(event) => setMood(event.target.value)} aria-label="选择心情标签">{moods.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14}/></div></div><span className="char-count">{content.length}/160</span><button onClick={submit} disabled={!content.trim()}><PenLine size={16}/>放上茶桌</button></div></section>;
}

export function CommunityFeed() {
  const { posts } = useDemoStore();
  const [selected, setSelected] = useState<CommunityPost | null>(null);
  const [loading, setLoading] = useState(false);
  const refresh = () => { setLoading(true); window.setTimeout(() => setLoading(false), 650); };
  return <section className="community-section"><div className="feed-heading"><div><span>茶馆动态</span><small>模拟社区内容</small></div><button onClick={refresh} disabled={loading}><RefreshCw size={15} className={loading ? "spin" : ""}/>{loading ? "添茶中" : "刷新"}</button></div>{loading ? <div className="feed-loading"><LoaderCircle className="spin"/><span>正在为茶桌添一壶新茶……</span></div> : posts.length === 0 ? <div className="feed-empty"><MessageCircle/><strong>今晚茶桌还很安静</strong><span>写下第一句话，让灯光为你亮着。</span></div> : <div className="post-list">{posts.map((post) => <PostCard key={post.id} post={post} onComments={() => setSelected(post)}/>)}</div>}<CommentDialog post={selected ? posts.find((post) => post.id === selected.id) ?? null : null} onClose={() => setSelected(null)}/></section>;
}

function PostCard({ post, onComments }: { post: CommunityPost; onComments: () => void }) {
  const { toggleLike, toggleSavePost, deletePost, showToast } = useDemoStore();
  const [more, setMore] = useState(false);
  return <article className={`post-card ${post.anonymous ? "anonymous" : ""}`}><header><span className="post-avatar">{post.avatarText}</span><div><strong>{post.author}</strong><span>{post.level} · {post.createdAt}</span></div><button className="post-more" aria-label={`更多操作：${post.author}的动态`} onClick={() => setMore(!more)}><MoreHorizontal size={18}/></button>{more && <div className="post-menu">{post.mine && <button onClick={() => deletePost(post.id)}><Trash2 size={14}/>删除我的动态</button>}<button onClick={() => { showToast("举报入口已记录演示操作，未来接入内容审核服务"); setMore(false); }}><Flag size={14}/>举报内容</button></div>}</header><p>{post.content}</p><span className="mood-tag">#{post.mood}</span><footer><button aria-label={`${post.liked ? "取消点赞" : "点赞"}：${post.author}的动态`} className={post.liked ? "active" : ""} onClick={() => toggleLike(post.id)}><Heart size={17} fill={post.liked ? "currentColor" : "none"}/>{post.likes}</button><button aria-label={`评论：${post.author}的动态`} onClick={onComments}><MessageCircle size={17}/>{post.comments.length}</button><button aria-label={`${post.saved ? "取消收藏" : "收藏"}：${post.author}的动态`} className={post.saved ? "active" : ""} onClick={() => toggleSavePost(post.id)}><Bookmark size={17} fill={post.saved ? "currentColor" : "none"}/>{post.saved ? "已收藏" : "收藏"}</button></footer></article>;
}

function CommentDialog({ post, onClose }: { post: CommunityPost | null; onClose: () => void }) {
  const { addComment, showToast } = useDemoStore();
  const [content, setContent] = useState("");
  const submit = () => { if (!post || !content.trim()) return; addComment(post.id, content.trim()); setContent(""); };
  return <Modal open={Boolean(post)} onClose={onClose} title="围着这杯茶，慢慢聊" eyebrow={post ? `${post.author} · ${post.comments.length} 条评论` : "评论"} size="medium">{post && <div className="comment-dialog"><blockquote>{post.content}</blockquote><div className="comment-list">{post.comments.length ? post.comments.map((comment) => <div key={comment.id}><span>{comment.author.slice(0, 1)}</span><p><strong>{comment.author}<small>{comment.createdAt}</small></strong>{comment.content}</p></div>) : <div className="comment-empty">还没有评论，留下一句温和的话吧。</div>}</div><div className="comment-input"><input value={content} onChange={(event) => setContent(event.target.value)} onKeyDown={(event) => event.key === "Enter" && submit()} placeholder="回应这位茶友……"/><button onClick={submit} disabled={!content.trim()} aria-label="发送评论"><Send size={17}/></button></div><button className="report-link" onClick={() => showToast("举报入口已打开演示流程")}><Flag size={13}/>举报这条内容</button></div>}</Modal>;
}
