"use client";

import Image from "next/image";
import { useState } from "react";

export function XiaochalingAvatar({ size = "large", night = false }: { size?: "small" | "medium" | "large"; night?: boolean }) {
  const [failed, setFailed] = useState(false);
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return (
    <div className={`xiaochaling-avatar avatar-${size} ${night ? "avatar-night" : ""}`} aria-label="小茶灵形象预留位">
      {!failed ? (
        <Image src={`${basePath}/xiaochaling.png`} alt="小茶灵" fill sizes="(max-width: 600px) 140px, 190px" unoptimized className="xiaochaling-image" onError={() => setFailed(true)} />
      ) : (
        <div className="avatar-placeholder">
          <span className="avatar-halo" />
          <svg viewBox="0 0 90 90" aria-hidden="true">
            <path d="M46 68C35 51 35 32 52 19c3 18-1 34-6 49Z" />
            <path d="M44 68C29 61 20 48 22 34c15 6 23 17 22 34Z" />
            <path d="M44 69c0-18 3-31 12-43" className="avatar-stem" />
          </svg>
          {size !== "small" && <span>小茶灵形象待接入</span>}
        </div>
      )}
    </div>
  );
}
