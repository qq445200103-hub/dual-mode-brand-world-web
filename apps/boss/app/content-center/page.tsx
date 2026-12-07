import Link from "next/link";
import { ArrowLeft, CheckCircle2, Download, FileText, ImageIcon, Sparkles } from "lucide-react";

import { listDailyPackages } from "@/lib/daily-content/archive";
import styles from "./content-center.module.css";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ date?: string | string[] }> };

export default async function ContentCenter({ searchParams }: Props) {
  const query = await searchParams;
  const packages = await listDailyPackages();
  const requested = typeof query.date === "string" ? query.date : undefined;
  const selected = packages.find((item) => item.manifest.date === requested) || packages[0];
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.back}><ArrowLeft size={18} /> 返回老板工作台</Link>
        <div className={styles.brand}>青禾茶业示例 <span>DAILY STUDIO</span></div>
      </header>

      <section className={styles.intro}>
        <div>
          <p className={styles.kicker}>小茶灵 · 每日自动内容包 V1</p>
          <h1>每天的好内容，<br />已经替你准备好。</h1>
        </div>
        <p className={styles.lead}>系统每日读取企业核实资料，生成短视频脚本、品牌海报、三平台文案和工作日报；规则质检通过后，统一归档到这里。</p>
      </section>

      {!selected ? (
        <section className={styles.empty}><Sparkles size={30} /><h2>等待第一份内容包</h2><p>服务器定时任务将在每天 07:00 自动生产，也可由部署验证立即触发。</p></section>
      ) : (
        <>
          <section className={styles.feature}>
            <figure className={styles.posterWrap}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={selected.manifest.artifacts["poster.png"]} alt={`${selected.manifest.date} ${selected.manifest.theme}模板海报`} className={styles.poster} />
              <figcaption>1080 × 1440 品牌模板海报</figcaption>
            </figure>
            <article className={styles.brief}>
              <div className={styles.status}><CheckCircle2 size={17} /> 规则质检已通过 · {selected.manifest.quality.score} 分</div>
              <p className={styles.date}>{selected.manifest.date}</p>
              <h2>{selected.manifest.theme}</h2>
              <p className={styles.goal}>{selected.draft.goal}</p>
              <div className={styles.stats}>
                <div><strong>1</strong><span>视频脚本</span></div>
                <div><strong>1</strong><span>模板海报</span></div>
                <div><strong>3</strong><span>发布文案</span></div>
                <div><strong>1</strong><span>工作日报</span></div>
              </div>
              <div className={styles.downloads}>
                <a href={selected.manifest.artifacts["video-script.md"]}><Download size={16} /> 视频脚本</a>
                <a href={selected.manifest.artifacts["publish-copy.md"]}><Download size={16} /> 三条文案</a>
                <a href={selected.manifest.artifacts["daily-report.md"]}><Download size={16} /> 工作日报</a>
                <a href={selected.manifest.artifacts["poster.png"]}><Download size={16} /> 海报原图</a>
              </div>
              <p className={styles.mode}>{selected.manifest.generationMode === "openai" ? "AI 结构化生成" : "核实资料模板保底"} · {selected.manifest.attempts} 次生成 · {selected.manifest.notification.detail}</p>
            </article>
          </section>

          <section className={styles.contentGrid}>
            <article className={styles.scriptCard}>
              <span><FileText size={18} /> 今日短视频脚本</span>
              <h3>{selected.draft.videoScript.title}</h3>
              <p className={styles.hook}>“{selected.draft.videoScript.hook}”</p>
              <ol>{selected.draft.videoScript.scenes.map((scene) => <li key={scene.startSecond}><time>{scene.startSecond}—{scene.endSecond}s</time><p>{scene.visual}</p><small>{scene.subtitle}</small></li>)}</ol>
            </article>
            <div className={styles.posts}>
              {selected.draft.posts.map((post) => <article key={post.platform}><span>{post.platform}</span><h3>{post.headline}</h3><p>{post.body}</p><small>{post.hashtags.map((tag) => tag.startsWith("#") ? tag : `#${tag}`).join(" ")}</small></article>)}
            </div>
          </section>
        </>
      )}

      <section className={styles.archive}>
        <div><p className={styles.kicker}>按日期归档</p><h2>历史内容包</h2></div>
        <div className={styles.archiveList}>{packages.map((item) => <Link key={item.manifest.date} href={`/content-center?date=${item.manifest.date}`} className={item.manifest.date === selected?.manifest.date ? styles.active : undefined}><span><ImageIcon size={16} /> {item.manifest.date}</span><strong>{item.manifest.theme}</strong><small>{item.manifest.productName} · 质检 {item.manifest.quality.score} 分</small></Link>)}</div>
      </section>
      <footer>内容依据青禾茶业示例企业核实资料生产 · 发布前请确认当天库存、价格与活动安排</footer>
    </main>
  );
}
