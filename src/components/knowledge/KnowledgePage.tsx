"use client";

import { Bookmark, CheckCircle2, Clock3, Copy, Feather, HeartPulse, Leaf, Share2, ShieldAlert, Sparkles } from "lucide-react";
import { useDemoStore } from "@/store/useDemoStore";

export function KnowledgePage() {
  const { article, savedArticle, toggleArticle, showToast } = useDemoStore();
  const share = async () => {
    const payload = { title: article.title, text: article.summary, url: window.location.href };
    if (navigator.share) await navigator.share(payload).catch(() => undefined);
    else { await navigator.clipboard.writeText(`${article.title}｜${article.summary}`); showToast("今日知识摘要已复制"); }
  };
  return (
    <div className="page knowledge-page page-enter">
      <header className="page-title"><span className="eyebrow"><Feather size={13}/> 每日只读一篇</span><h1>不追赶信息，只带走一件有用的小事。</h1><p>内容经过生活方式边界校验；来源未核实时，会明确等待运营审核。</p></header>
      <article className="knowledge-hero">
        <div className="knowledge-art"><span className="water-ring ring-one"/><span className="water-ring ring-two"/><div className="cup"><i/><Leaf size={30}/></div><blockquote>慢一点喝，<br/>也慢一点生活。</blockquote></div>
        <div className="knowledge-content">
          <div className="knowledge-meta"><span>{article.category}</span><span><Clock3 size={14}/>{article.readTime}</span><span><CheckCircle2 size={14}/>{article.reviewStatus}</span></div>
          <h2>{article.title}</h2><p className="knowledge-summary">{article.summary}</p>
          <div className="knowledge-source"><div><small>内容来源</small><strong>{article.source}</strong></div><div><small>最近更新</small><strong>{article.updatedAt}</strong></div></div>
          <div className="article-body">{article.content.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
          <div className="caution-note"><ShieldAlert size={19}/><div><strong>一份谨慎提示</strong><p>{article.caution}</p></div></div>
          <div className="knowledge-actions"><button className={savedArticle ? "saved" : ""} onClick={toggleArticle}><Bookmark size={17} fill={savedArticle ? "currentColor" : "none"}/>{savedArticle ? "已收藏" : "收藏"}</button><button onClick={share}><Share2 size={17}/>分享摘要</button><button onClick={() => { navigator.clipboard.writeText(article.title); showToast("标题已复制"); }}><Copy size={17}/>复制标题</button></div>
        </div>
      </article>
      <section className="knowledge-values"><div><Sparkles size={20}/><h3>少一点绝对结论</h3><p>不宣传治疗、减肥或养胃功效，也不制造健康焦虑。</p></div><div><HeartPulse size={20}/><h3>多一点个体差异</h3><p>孕期、服药与睡眠敏感等情况，优先建议咨询专业人士。</p></div><div><Leaf size={20}/><h3>把知识放回生活</h3><p>今天记得把水放在看得见、顺手可取的地方。</p></div></section>
      <footer className="medical-disclaimer">内容仅用于生活方式科普，不能替代专业医疗建议。</footer>
    </div>
  );
}
