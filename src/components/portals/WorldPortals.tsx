import {
  ArrowUpRight,
  Bot,
  Leaf,
  Palette,
  PenLine,
  ShoppingBag,
  Sparkles,
  Sprout,
} from "lucide-react";
import Link from "next/link";

const workspaces = [
  { title: "文字工作台", note: "文案、脚本与方案", href: "https://text.example.com", icon: PenLine },
  { title: "画板工作台", note: "海报、包装与宣传图", href: "https://canvas.example.com", icon: Palette },
  { title: "老板AI助手", note: "经营规划与今日交付", href: "https://example.com/boss?view=planning", icon: Bot },
  { title: "茶企品牌服务", note: "品牌展示与 AI 选茶", href: "https://example.com/tea-service", icon: Leaf },
] as const;

export function WorkWorldPage() {
  return (
    <div className="page portal-page page-enter">
      <header className="portal-hero portal-work">
        <span className="eyebrow">工作世界</span>
        <h1>让创作、经营与品牌服务，<br />从同一片叶子出发。</h1>
        <p>这里保留现有工作台的正式入口；个人端只负责连接，不复制、不改写它们的生产功能。</p>
      </header>
      <section className="portal-grid">
        {workspaces.map(({ title, note, href, icon: Icon }) => (
          <a href={href} target="_blank" rel="noreferrer" key={href}>
            <span><Icon size={24} /></span><small>已上线服务</small><h2>{title}</h2><p>{note}</p><b>打开服务 <ArrowUpRight size={15} /></b>
          </a>
        ))}
      </section>
    </div>
  );
}

export function TeaServicePage() {
  return (
    <div className="page portal-page page-enter">
      <header className="portal-hero portal-tea">
        <span className="eyebrow">茶企品牌与选茶服务</span>
        <h1>从一杯适合你的茶，<br />连接真实茶园与品牌故事。</h1>
        <p>个人端保留统一入口，正式产品、品牌资料与选茶服务继续由现有茶企服务承载。</p>
        <a href="https://example.com/tea-service" target="_blank" rel="noreferrer">进入正式茶服务 <ArrowUpRight size={17} /></a>
      </header>
      <section className="tea-service-route">
        <div><span><ShoppingBag size={22} /></span><h2>品牌与产品</h2><p>查看茶园、工艺与产品信息。</p></div>
        <div><span><Sparkles size={22} /></span><h2>AI 选茶</h2><p>从场景、口味与预算出发获得建议。</p></div>
        <div><span><Sprout size={22} /></span><h2>回到生活世界</h2><p>打卡、养茶苗、去茶馆分享。</p><Link href="/life">继续生活世界</Link></div>
      </section>
    </div>
  );
}
