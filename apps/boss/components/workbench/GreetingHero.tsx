import { MessageCircleMore } from "lucide-react";

type GreetingHeroProps = {
  bossName?: string;
  assistantHref: string;
};

export function GreetingHero({ bossName = "老板", assistantHref }: GreetingHeroProps) {
  return (
    <div className="greeting-hero">
      <div className="greeting-copy">
        <p>
          下午好，{bossName}，
          <span className="greeting-assistant-note">你的小助理给你整理了些内容。</span>
        </p>
      </div>

      <a className="ask-xiaochaling-card" href={assistantHref}>
        <span className="ask-xiaochaling-icon" aria-hidden="true">
          <MessageCircleMore />
        </span>
        <span>
          <strong>问问小茶灵</strong>
          <small>有什么需要我帮忙的？</small>
        </span>
      </a>
    </div>
  );
}
