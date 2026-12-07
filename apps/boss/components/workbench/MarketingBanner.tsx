import Image from "next/image";

type MarketingBannerProps = {
  eyebrow: string;
  title: string;
  description: string;
  actionLabel: string;
  href: string;
};

export function MarketingBanner({
  eyebrow,
  title,
  description,
  actionLabel,
  href,
}: MarketingBannerProps) {
  return (
    <section className="marketing-banner" aria-labelledby="marketing-banner-title">
      <Image
        src="/boss/images/spring-tea-banner.png"
        alt=""
        fill
        priority
        sizes="(max-width: 768px) 100vw, 1120px"
        className="marketing-banner-image"
      />
      <div className="marketing-banner-wash" />
      <div className="marketing-banner-copy">
        <span className="marketing-banner-eyebrow">{eyebrow}</span>
        <h2 id="marketing-banner-title">{title}</h2>
        <p>{description}</p>
        <a href={href}>{actionLabel}</a>
      </div>
    </section>
  );
}
