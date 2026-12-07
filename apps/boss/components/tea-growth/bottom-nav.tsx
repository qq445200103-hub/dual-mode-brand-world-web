"use client";

import Link from "next/link";
import { Home, MessageCircle, Sprout, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "@/app/tea-growth/tea-growth.module.css";

export function BottomNav() {
  const [showCropNotice, setShowCropNotice] = useState(false);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
  }, []);

  const showComingSoonNotice = () => {
    setShowCropNotice(true);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setShowCropNotice(false), 2_200);
  };

  return (
    <nav className={styles.bottomNav} aria-label="主要导航">
      <a
        className={`${styles.navItem} ${styles.navItemActive}`}
        href="http://localhost:3011/"
      >
        <span className={styles.navIcon}>
          <Home size={18} strokeWidth={1.8} />
        </span>
        首页
      </a>
      <button
        className={`${styles.navItem} ${styles.navItemButton}`}
        type="button"
        onClick={showComingSoonNotice}
        aria-describedby={showCropNotice ? "crop-coming-soon" : undefined}
      >
        <span className={styles.navIcon}>
          <Sprout size={18} strokeWidth={1.8} />
        </span>
        农作物
      </button>
      <Link className={styles.navItem} href="/social-teahouse">
        <span className={styles.navIcon}>
          <MessageCircle size={18} strokeWidth={1.8} />
        </span>
        社交茶馆
      </Link>
      <a className={styles.navItem} href="#reward">
        <span className={styles.navIcon}>
          <UserRound size={18} strokeWidth={1.8} />
        </span>
        我的
      </a>
      {showCropNotice ? (
        <span className={styles.navToast} id="crop-coming-soon" role="status">
          农作物功能正在加紧上线
        </span>
      ) : null}
    </nav>
  );
}
