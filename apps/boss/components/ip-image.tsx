"use client";

import Image from "next/image";
import { useState } from "react";
import { Leaf } from "lucide-react";
import { cn } from "@/lib/utils";

interface IpImageProps {
  className?: string;
  imageClassName?: string;
  priority?: boolean;
}

export function IpImage({ className, imageClassName, priority = false }: IpImageProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <div className={cn("relative overflow-hidden", className)}>
      {!hasError ? (
        <Image
          src="/xiaochaling.png"
          alt="小茶灵品牌形象"
          fill
          priority={priority}
          sizes="(max-width: 768px) 180px, 320px"
          className={cn("object-contain", imageClassName)}
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center" aria-label="小茶灵图片占位">
          <div className="absolute left-[22%] top-[18%] h-20 w-12 rotate-[-35deg] rounded-[100%_0_100%_0] border border-white/20 bg-white/10" />
          <div className="absolute bottom-[12%] right-[17%] h-28 w-16 rotate-[32deg] rounded-[100%_0_100%_0] border border-white/15 bg-white/5" />
          <div className="relative flex h-28 w-28 flex-col items-center justify-center rounded-full border border-white/25 bg-white/10 text-center text-white shadow-2xl backdrop-blur-md">
            <Leaf className="mb-1 h-9 w-9 text-[#DDE7C9]" strokeWidth={1.5} />
            <span className="font-display text-base font-bold tracking-[0.18em]">小茶灵</span>
          </div>
        </div>
      )}
    </div>
  );
}
