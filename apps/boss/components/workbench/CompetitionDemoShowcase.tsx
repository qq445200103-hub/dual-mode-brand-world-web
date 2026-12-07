import {
  CalendarDays,
  CircleDollarSign,
  Clapperboard,
  LibraryBig,
  Megaphone,
  UsersRound,
} from "lucide-react";

const funnel = [
  { label: "触达访客", value: "320", width: "100%" },
  { label: "产生咨询", value: "28", width: "72%" },
  { label: "高意向", value: "8", width: "48%" },
  { label: "模拟成交", value: "4", width: "30%" },
];

const schedule = [
  { time: "10:00", owner: "文案员工", task: "发布茶园故事朋友圈" },
  { time: "14:00", owner: "视觉员工", task: "完成企业茶礼海报" },
  { time: "20:00", owner: "客服员工", task: "跟进高意向客户" },
];

export function CompetitionDemoShowcase() {
  return (
    <section className="competition-showcase" aria-labelledby="competition-showcase-title">
      <div className="competition-showcase-heading">
        <h2 id="competition-showcase-title">自动生成销售可视化</h2>
      </div>

      <div className="competition-demo-grid">
        <article className="competition-demo-card competition-demo-card-wide" id="demo-sales">
          <div className="competition-card-heading">
            <span className="competition-card-icon competition-card-icon-orange"><CircleDollarSign /></span>
            <div>
              <span>销售转化演示</span>
              <h3>从内容触达到模拟成交</h3>
            </div>
            <small>模拟</small>
          </div>

          <div className="competition-sales-summary">
            <div>
              <span>今日模拟销售额</span>
              <strong>¥2,356</strong>
              <small>4 笔订单 · 演示客单价 ¥589</small>
            </div>
            <div className="competition-goal-ring" aria-label="模拟目标完成 79%">
              <strong>79%</strong>
              <span>目标 ¥3,000</span>
            </div>
          </div>

          <div className="competition-funnel" aria-label="模拟销售漏斗">
            {funnel.map((item) => (
              <div className="competition-funnel-row" key={item.label}>
                <span>{item.label}</span>
                <div><i style={{ width: item.width }} /></div>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="competition-demo-card" id="demo-video">
          <div className="competition-card-heading">
            <span className="competition-card-icon competition-card-icon-coral"><Clapperboard /></span>
            <div>
              <span>AI 视频员工</span>
              <h3>今日短视频工位</h3>
            </div>
            <small>演示</small>
          </div>
          <div className="competition-video-preview" aria-hidden="true">
            <span className="competition-play-button">▶</span>
            <div>
              <b>茶园晨雾的第一杯茶</b>
              <span>00:28 · 竖屏口播</span>
            </div>
          </div>
          <ul className="competition-compact-list">
            <li><span>脚本</span><b>已完成</b></li>
            <li><span>画面分镜</span><b>6 镜</b></li>
            <li><span>等待老板确认</span><b>1 件</b></li>
          </ul>
        </article>

        <article className="competition-demo-card competition-plan-card" id="demo-marketing-plan">
          <div className="competition-card-heading">
            <span className="competition-card-icon competition-card-icon-green"><Megaphone /></span>
            <div>
              <span>模拟营销方案</span>
              <h3>夏季茶礼增长计划</h3>
            </div>
            <small>模拟</small>
          </div>
          <ol className="competition-plan-steps">
            <li>
              <span>01</span>
              <div><b>种草</b><small>茶园故事 × 3 条朋友圈</small></div>
            </li>
            <li>
              <span>02</span>
              <div><b>承接</b><small>礼赠海报 × 2 张 + 茶客服</small></div>
            </li>
            <li>
              <span>03</span>
              <div><b>跟进</b><small>8 条高意向分批提醒老板</small></div>
            </li>
          </ol>
        </article>

        <article className="competition-demo-card" id="demo-library">
          <div className="competition-card-heading">
            <span className="competition-card-icon competition-card-icon-blue"><LibraryBig /></span>
            <div>
              <span>企业资料库</span>
              <h3>茶企知识演示</h3>
            </div>
            <small>演示</small>
          </div>
          <div className="competition-library-stats">
            <div><strong>36</strong><span>产品知识</span></div>
            <div><strong>24</strong><span>客服问答</span></div>
            <div><strong>12</strong><span>品牌故事</span></div>
          </div>
          <p className="competition-card-note">文案、视觉和客服员工共享同一套企业知识口径。</p>
        </article>

        <article className="competition-demo-card competition-demo-card-wide" id="demo-calendar">
          <div className="competition-card-heading">
            <span className="competition-card-icon competition-card-icon-violet"><CalendarDays /></span>
            <div>
              <span>营销日历</span>
              <h3>三名员工今天如何协作</h3>
            </div>
            <small>模拟</small>
          </div>
          <div className="competition-schedule">
            {schedule.map((item) => (
              <div className="competition-schedule-item" key={item.time}>
                <time>{item.time}</time>
                <span className="competition-schedule-dot" />
                <div><b>{item.owner}</b><span>{item.task}</span></div>
                <small>计划中</small>
              </div>
            ))}
          </div>
          <div className="competition-schedule-summary">
            <UsersRound />
            <span>模拟闭环：内容吸引客户 → 客服承接咨询 → 老板跟进商机</span>
          </div>
        </article>
      </div>
    </section>
  );
}
