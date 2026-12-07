import { Info } from "lucide-react";

type ScoreCardProps = {
  score: number;
  target?: number;
  title?: string;
  unit?: string;
  status?: string;
  detail?: string;
  targetLabel?: string;
};

export function ScoreCard({
  score,
  target = 3,
  title = "AI 员工到岗",
  unit = "名",
  status = "等待连接",
  detail = "0 份今日真实产物",
  targetLabel,
}: ScoreCardProps) {
  const progress = target > 0 ? Math.min(100, Math.max(0, (score / target) * 100)) : 0;

  return (
    <section className="score-card" id="business-data" aria-labelledby="score-card-title">
      <div className="score-card-copy">
        <div className="score-card-label">
          <h2 id="score-card-title">{title}</h2>
          <Info aria-hidden="true" />
        </div>
        <div className="score-value">
          <strong>{score}</strong>
          <span>{unit}</span>
        </div>
        <div className="score-meta">
          <span className="score-status">
            <i aria-hidden="true" />
            {status}
          </span>
          <span className="score-divider" aria-hidden="true" />
          <span><b>{detail}</b></span>
        </div>
      </div>

      <div className="score-progress">
        <div
          className="score-ring"
          style={{ "--score-progress": `${progress * 3.6}deg` } as React.CSSProperties}
          role="img"
          aria-label={`AI 员工到岗率 ${Math.round(progress)}%`}
        >
          <div>
            <strong>{Math.round(progress)}%</strong>
          </div>
        </div>
        <p>{targetLabel || `共 ${target} 名员工`}</p>
      </div>
    </section>
  );
}
