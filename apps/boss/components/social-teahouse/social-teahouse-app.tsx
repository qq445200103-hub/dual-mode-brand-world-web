"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Coffee,
  Droplets,
  ExternalLink,
  Flame,
  Gift,
  Heart,
  Home,
  Leaf,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  Share2,
  Sparkles,
  Sprout,
  Star,
  UserRound,
  Wheat,
  X,
} from "lucide-react";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import {
  HEALTH_CHECKIN_EVENT,
  defaultHealthCheckinState,
  readHealthCheckinState,
  type HealthCheckinState,
  type HealthTaskId,
  writeHealthCheckinState,
} from "@/lib/health-checkin-store";
import {
  fixturePosts,
  fixtureUsers,
  healthKnowledge,
  type CommunityPost,
  type FixtureUser,
  type HealthKnowledge,
} from "@/lib/social-teahouse-fixtures";
import heroScene from "@/public/images/social-teahouse-hero-v2.png";
import morningScene from "@/public/images/social-teahouse-morning-v2.png";
import springTea from "@/public/images/spring-tea-banner.png";
import teaSeedling from "@/public/images/tea-seedling-mascot-v2.png";
import xiaoguaiAvatar from "@/public/images/user-xiaoguai-avatar.png";
import xiaochalingMascot from "@/public/images/xiaochaling-mascot.png";
import styles from "@/app/social-teahouse/social-teahouse.module.css";

type MainSection = "推荐" | "打卡" | "话题" | "知识" | "问答";
type FeedMode = "最新" | "最热" | "关注";

interface LocalPost extends CommunityPost {
  isMine: true;
}

const taskLabels: Record<HealthTaskId, string> = {
  "warm-water": "喝一杯温水",
  "short-walk": "散步 10 分钟",
  "first-tea": "泡今天的第一杯茶",
  "early-sleep": "22:30 前睡觉",
};

const taskIcons: Record<HealthTaskId, typeof Droplets> = {
  "warm-water": Droplets,
  "short-walk": Sprout,
  "first-tea": Coffee,
  "early-sleep": Sparkles,
};

const mainSections: readonly MainSection[] = ["推荐", "打卡", "话题", "知识", "问答"];
const feedModes: readonly FeedMode[] = ["最新", "最热", "关注"];
const fixtureUserById = new Map(fixtureUsers.map((user) => [user.id, user]));
const FEED_BATCH_SIZE = 10;
const SCHEDULED_FEED_ENDPOINT = "/boss/api/social-teahouse/feed";

function UserAvatar({
  user,
  mine = false,
  size = "normal",
}: {
  user?: FixtureUser;
  mine?: boolean;
  size?: "small" | "normal";
}) {
  if (mine) {
    return (
      <span className={`${styles.avatar} ${styles[`avatar${size}`]}`}>
        <Image src={xiaoguaiAvatar} alt="" fill sizes="48px" />
      </span>
    );
  }

  return (
    <span
      className={`${styles.avatar} ${styles[`avatar${size}`]}`}
      style={{ background: user?.avatarTone }}
      aria-hidden="true"
    >
      {user?.initials ?? "茶友"}
    </span>
  );
}

function PostVisual({ postId }: { postId: string }) {
  if (postId === "morning-water") {
    return (
      <div className={styles.featuredImage}>
        <Image
          src={morningScene}
          alt="晨间阳光下，小茶灵和一杯清茶"
          fill
          sizes="(max-width: 720px) 100vw, 560px"
        />
      </div>
    );
  }

  if (postId === "tea-note") {
    return (
      <div className={styles.mosaicVisual}>
        <span>
          <Image src={morningScene} alt="" fill sizes="180px" />
        </span>
        <span>
          <Image src={springTea} alt="" fill sizes="180px" />
        </span>
        <span className={styles.mosaicChecklist}>
          <strong>春季妙茶小清单</strong>
          <small>✓ 绿茶 · 清鲜明亮</small>
          <small>✓ 花茶 · 香气舒展</small>
          <small>✓ 白茶 · 清淡柔和</small>
        </span>
      </div>
    );
  }

  return null;
}

function PostCard({
  post,
  liked,
  saved,
  expanded,
  completed,
  onLike,
  onSave,
  onExpand,
  onComplete,
  onReply,
}: {
  post: CommunityPost | LocalPost;
  liked: boolean;
  saved: boolean;
  expanded: boolean;
  completed: boolean;
  onLike: () => void;
  onSave: () => void;
  onExpand: () => void;
  onComplete: () => void;
  onReply: () => void;
}) {
  const isMine = "isMine" in post;
  const user = isMine ? undefined : fixtureUserById.get(post.authorId);
  const authorName = isMine ? "小乖" : (user?.name ?? "茶友");

  return (
    <article className={styles.postCard}>
      <header className={styles.postHeader}>
        <UserAvatar user={user} mine={isMine} />
        <div className={styles.postIdentity}>
          <div>
            <strong>{authorName}</strong>
            <span className={styles.levelBadge}>Lv.{isMine ? 5 : user?.level ?? 1}</span>
            <span className={styles.friendBadge}>{isMine ? "我的分享" : "茶友"}</span>
          </div>
          <p>{post.time} · 来自杭州</p>
        </div>
        <button className={styles.moreButton} type="button" aria-label="更多操作">
          <MoreHorizontal size={20} />
        </button>
      </header>

      <button className={styles.postCopyButton} type="button" onClick={onExpand}>
        <span className={styles.postCopy}>{post.content}</span>
        {post.detail ? (
          <span className={`${styles.postDetail} ${expanded ? styles.postDetailExpanded : ""}`}>
            {post.detail}
          </span>
        ) : null}
      </button>

      <PostVisual postId={post.id} />

      <div className={styles.postTags}>
        {post.badge ? (
          <span className={styles.streakBadge}>
            <Flame size={12} fill="currentColor" /> {post.badge}
          </span>
        ) : null}
        {post.tags.map((tag) => (
          <span key={tag}># {tag}</span>
        ))}
      </div>

      {post.comments?.length ? (
        <div className={styles.commentPreview} aria-label="茶友回应">
          {post.comments.slice(0, 2).map((comment) => (
            <p key={comment.id}>
              <strong>{fixtureUserById.get(comment.authorId)?.name ?? "茶友"}</strong>
              <span>{comment.content}</span>
              <time>{comment.time}</time>
            </p>
          ))}
        </div>
      ) : null}

      {post.checkinTask ? (
        <button
          className={`${styles.checkinEcho} ${completed ? styles.checkinEchoDone : ""}`}
          type="button"
          onClick={onComplete}
        >
          {completed ? <CheckCircle2 size={16} /> : <Sprout size={16} />}
          <span>{completed ? "已同步到今日打卡" : post.checkinLabel}</span>
          <ChevronRight size={15} />
        </button>
      ) : null}

      <footer className={styles.postActions}>
        <button
          className={liked ? styles.actionActive : ""}
          type="button"
          aria-pressed={liked}
          onClick={onLike}
        >
          <Heart size={19} fill={liked ? "currentColor" : "none"} />
          {post.likes + (liked ? 1 : 0)}
        </button>
        <button type="button" onClick={onReply}>
          <MessageCircle size={19} />
          {post.replies}
        </button>
        <button
          className={saved ? styles.actionSaved : ""}
          type="button"
          aria-label={saved ? "取消收藏" : "收藏"}
          aria-pressed={saved}
          onClick={onSave}
        >
          <Star size={19} fill={saved ? "currentColor" : "none"} />
          {saved ? post.replies + 25 : post.replies + 24}
        </button>
        <button type="button" aria-label="分享">
          <Share2 size={19} />
          分享
        </button>
      </footer>
    </article>
  );
}

function KnowledgeDialog({
  item,
  onClose,
}: {
  item: HealthKnowledge;
  onClose: () => void;
}) {
  return (
    <div className={styles.modalBackdrop} role="presentation" onMouseDown={onClose}>
      <section
        className={styles.knowledgeSheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby="knowledge-detail-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button className={styles.sheetClose} type="button" aria-label="关闭" onClick={onClose}>
          <X size={20} />
        </button>
        <span className={styles.knowledgeSheetIcon}>
          <BookOpen size={23} />
        </span>
        <span className={styles.knowledgeSheetEyebrow}>{item.eyebrow}</span>
        <h2 id="knowledge-detail-title">{item.title}</h2>
        <strong>{item.metric}</strong>
        <p>{item.summary}</p>
        <div className={styles.knowledgeAction}>
          <Sparkles size={18} />
          <span>
            <small>今天可以这样做</small>
            {item.action}
          </span>
        </div>
        <a href={item.sourceUrl} target="_blank" rel="noreferrer">
          {item.source} <ExternalLink size={14} />
        </a>
      </section>
    </div>
  );
}

export function SocialTeahouseApp() {
  const [activeSection, setActiveSection] = useState<MainSection>("推荐");
  const [feedMode, setFeedMode] = useState<FeedMode>("最新");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [likedPosts, setLikedPosts] = useState<Set<string>>(() => new Set());
  const [savedPosts, setSavedPosts] = useState<Set<string>>(() => new Set());
  const [expandedPosts, setExpandedPosts] = useState<Set<string>>(() => new Set());
  const [localPosts, setLocalPosts] = useState<LocalPost[]>([]);
  const [scheduledPosts, setScheduledPosts] = useState<CommunityPost[]>([]);
  const [feedLimit, setFeedLimit] = useState(FEED_BATCH_SIZE);
  const [healthState, setHealthState] =
    useState<HealthCheckinState>(defaultHealthCheckinState);
  const [composerOpen, setComposerOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [selectedTask, setSelectedTask] = useState<HealthTaskId | "">("");
  const [knowledgeOpen, setKnowledgeOpen] = useState<HealthKnowledge | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    setHealthState(readHealthCheckinState());

    const syncHealthState = (event: Event) => {
      const customEvent = event as CustomEvent<HealthCheckinState>;
      setHealthState(customEvent.detail ?? readHealthCheckinState());
    };

    window.addEventListener(HEALTH_CHECKIN_EVENT, syncHealthState);
    window.addEventListener("storage", syncHealthState);
    return () => {
      window.removeEventListener(HEALTH_CHECKIN_EVENT, syncHealthState);
      window.removeEventListener("storage", syncHealthState);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const controller = new AbortController();

    void fetch(SCHEDULED_FEED_ENDPOINT, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) return;
        const payload = (await response.json()) as { posts?: CommunityPost[] };
        if (Array.isArray(payload.posts)) {
          setScheduledPosts(payload.posts);
        }
      })
      .catch((error: unknown) => {
        if ((error as Error).name !== "AbortError") {
          console.warn("未能读取定时生成的茶馆内容。", error);
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    setFeedLimit(FEED_BATCH_SIZE);
  }, [activeSection, feedMode, searchQuery]);

  const completedCount = Object.values(healthState.taskCompletion).filter(Boolean).length;
  const healthValue = 100 + completedCount * 5;

  const visiblePosts = useMemo(() => {
    let posts: (CommunityPost | LocalPost)[] = [
      ...localPosts,
      ...scheduledPosts,
      ...fixturePosts,
    ];

    if (activeSection === "打卡") {
      posts = posts.filter((post) => post.checkinTask || post.topic === "今日打卡");
    } else if (activeSection === "问答") {
      posts = posts.filter((post) => Boolean(post.detail));
    }

    if (feedMode === "最热") {
      posts = [...posts].sort((a, b) => b.likes - a.likes);
    } else if (feedMode === "关注") {
      posts = posts.filter(
        (post) => "isMine" in post || ["fixture-user-006", "fixture-user-028"].includes(post.authorId),
      );
    }

    const query = searchQuery.trim().toLowerCase();
    if (!query) return posts;

    return posts.filter((post) => {
      const user =
        "isMine" in post
          ? undefined
          : fixtureUserById.get(post.authorId);
      return [post.content, post.detail, post.topic, ...post.tags, user?.name]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [activeSection, feedMode, localPosts, scheduledPosts, searchQuery]);

  const displayedPosts = visiblePosts.slice(0, feedLimit);
  const remainingPostCount = Math.max(0, visiblePosts.length - displayedPosts.length);

  const toggleSetItem = (
    setter: React.Dispatch<React.SetStateAction<Set<string>>>,
    id: string,
  ) => {
    setter((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const completeTask = (taskId: HealthTaskId) => {
    const currentValue = healthState.taskCompletion[taskId];
    const next = writeHealthCheckinState((current) => ({
      taskCompletion: {
        ...current.taskCompletion,
        [taskId]: !currentValue,
      },
    }));
    setHealthState(next);
    setToast(currentValue ? "已从今日打卡中撤回" : "打卡已同步，茶苗长大一点点");
  };

  const selectMainSection = (section: MainSection) => {
    setActiveSection(section);
    if (section === "知识") setKnowledgeOpen(healthKnowledge[0]);
    if (section === "话题") setFeedMode("最热");
    if (section === "问答") setFeedMode("最新");
  };

  const openReply = (post: CommunityPost | LocalPost) => {
    const author =
      "isMine" in post
        ? "小乖"
        : fixtureUserById.get(post.authorId)?.name ?? "茶友";
    setDraft(`回复 @${author}：`);
    setComposerOpen(true);
  };

  const submitPost = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = draft.trim();
    if (!content) return;

    const now = new Date();
    const nextPost: LocalPost = {
      id: `local-${now.getTime()}`,
      authorId: "local-current-user",
      topic: selectedTask ? "今日打卡" : "茶友闲聊",
      time: now.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
      content,
      tags: selectedTask ? ["我的打卡", taskLabels[selectedTask]] : ["茶馆新话题"],
      likes: 0,
      replies: 0,
      checkinTask: selectedTask || undefined,
      checkinLabel: selectedTask ? taskLabels[selectedTask] : undefined,
      isMine: true,
    };

    setLocalPosts((current) => [nextPost, ...current]);
    if (selectedTask && !healthState.taskCompletion[selectedTask]) {
      completeTask(selectedTask);
    } else {
      setToast("分享已放到茶桌上");
    }
    setDraft("");
    setSelectedTask("");
    setActiveSection("推荐");
    setFeedMode("最新");
    setComposerOpen(false);
  };

  return (
    <main className={styles.pageShell}>
      <div className={styles.appFrame}>
        <header className={styles.topHeader}>
          <Link className={styles.brandMark} href="/tea-growth" aria-label="回到小茶灵成长页">
            <Image src={xiaochalingMascot} alt="" sizes="56px" />
          </Link>
          <h1>社交茶馆</h1>
          <button className={styles.notificationButton} type="button" aria-label="查看消息">
            <Bell size={28} />
            <span />
          </button>
        </header>

        <div className={styles.primaryNavRow}>
          <nav className={styles.primaryNav} aria-label="社交茶馆内容导航">
            {mainSections.map((section) => (
              <button
                className={activeSection === section ? styles.primaryNavActive : ""}
                type="button"
                key={section}
                onClick={() => selectMainSection(section)}
              >
                {section === "打卡" ? <Leaf size={17} fill="currentColor" /> : null}
                {section}
              </button>
            ))}
          </nav>
          <button className={styles.publishButton} type="button" onClick={() => setComposerOpen(true)}>
            <Plus size={24} /> 发布
          </button>
        </div>

        <section className={styles.heroCard}>
          <Image
            className={styles.heroImage}
            src={heroScene}
            alt="阳光茶馆里，小茶灵守着一桌清茶"
            fill
            priority
            sizes="(max-width: 720px) 100vw, 920px"
          />
          <span className={styles.heroWash} />
          <div className={styles.heroCopy}>
            <h2>
              欢迎来到小茶灵茶馆 <Leaf size={22} fill="currentColor" />
            </h2>
            <p className={styles.rewardTagline}>
              <Gift className={styles.rewardGift} size={19} aria-hidden="true" />
              <span>坚持打卡，收获茶叶与好礼</span>
            </p>
          </div>
          <div className={styles.heroStats}>
            <div>
              <span><CalendarDays size={17} /> 今日打卡</span>
              <strong>{completedCount} 项</strong>
            </div>
            <div>
              <span><CheckCircle2 size={17} /> 连续打卡</span>
              <strong>28 天</strong>
            </div>
            <div>
              <span><Heart size={17} /> 健康值</span>
              <strong>{healthValue} ↑</strong>
            </div>
          </div>
        </section>

        <section className={styles.quickGrid} aria-label="茶馆快捷入口">
          <button type="button" onClick={() => selectMainSection("打卡")}>
            <span className={`${styles.quickIcon} ${styles.quickTea}`}><Coffee size={32} /></span>
            热门打卡
          </button>
          <button type="button" onClick={() => setKnowledgeOpen(healthKnowledge[0])}>
            <span className={`${styles.quickIcon} ${styles.quickBook}`}><BookOpen size={31} /></span>
            健康知识
          </button>
          <button type="button" onClick={() => setToast("附近茶友功能会在授权定位后开启")}>
            <span className={`${styles.quickIcon} ${styles.quickPin}`}><MapPin size={32} /></span>
            附近茶友
          </button>
          <button type="button" onClick={() => setToast("一周健康打卡计划已为你准备")}>
            <span className={`${styles.quickIcon} ${styles.quickCalendar}`}><CalendarDays size={31} /></span>
            活动专区
          </button>
        </section>

        <div className={styles.contentGrid}>
          <section className={styles.feedColumn} aria-labelledby="feed-title">
            <header className={styles.feedHeader}>
              <nav aria-label="动态排序">
                {feedModes.map((mode) => (
                  <button
                    className={feedMode === mode ? styles.feedModeActive : ""}
                    type="button"
                    key={mode}
                    onClick={() => setFeedMode(mode)}
                  >
                    {mode}
                  </button>
                ))}
              </nav>
              <span className={styles.feedCount}>{visiblePosts.length} 条动态</span>
              <button
                className={styles.feedSearchButton}
                type="button"
                aria-label="搜索茶馆内容"
                onClick={() => setSearchOpen((current) => !current)}
              >
                {searchOpen ? <X size={19} /> : <Search size={19} />}
              </button>
              <h2 id="feed-title" className={styles.srOnly}>茶馆动态</h2>
            </header>

            {searchOpen ? (
              <label className={styles.inlineSearch}>
                <Search size={17} />
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="搜索茶友、知识或话题"
                />
              </label>
            ) : null}

            <div className={styles.feed}>
              {visiblePosts.length ? (
                <>
                  {displayedPosts.map((post) => (
                    <PostCard
                      post={post}
                      key={post.id}
                      liked={likedPosts.has(post.id)}
                      saved={savedPosts.has(post.id)}
                      expanded={expandedPosts.has(post.id)}
                      completed={
                        post.checkinTask ? healthState.taskCompletion[post.checkinTask] : false
                      }
                      onLike={() => toggleSetItem(setLikedPosts, post.id)}
                      onSave={() => toggleSetItem(setSavedPosts, post.id)}
                      onExpand={() => toggleSetItem(setExpandedPosts, post.id)}
                      onComplete={() => post.checkinTask && completeTask(post.checkinTask)}
                      onReply={() => openReply(post)}
                    />
                  ))}
                  {remainingPostCount ? (
                    <button
                      className={styles.loadMorePosts}
                      type="button"
                      onClick={() => setFeedLimit((current) => current + FEED_BATCH_SIZE)}
                    >
                      <span>
                        再上一轮新茶
                        <small>
                          已浏览 {displayedPosts.length} / {visiblePosts.length}
                        </small>
                      </span>
                      <ChevronDown size={20} />
                    </button>
                  ) : null}
                </>
              ) : (
                <div className={styles.emptyState}>
                  <Sprout size={30} />
                  <strong>这张茶桌还空着</strong>
                  <p>换个关键词，或把你的第一句话放在这里。</p>
                </div>
              )}
            </div>
          </section>

          <aside className={styles.sideColumn}>
            <section className={styles.sideCard}>
              <header>
                <h2>热门话题</h2>
                <button type="button" onClick={() => selectMainSection("话题")}>全部 <ChevronRight size={15} /></button>
              </header>
              <ol className={styles.trendList}>
                {["晨起喝水打卡", "春季养肝小知识", "今日饮茶建议", "运动与作息", "治愈瞬间"].map((topic, index) => (
                  <li key={topic}>
                    <button type="button" onClick={() => { setSearchQuery(topic.slice(0, 4)); setSearchOpen(true); }}>
                      <span>#</span> {topic}
                    </button>
                    <small><Flame size={12} fill="currentColor" /> {index < 2 ? "热议" : "上升"}</small>
                  </li>
                ))}
              </ol>
            </section>

            <section className={styles.sideCard}>
              <header>
                <h2>健康知识</h2>
                <button type="button" onClick={() => setKnowledgeOpen(healthKnowledge[0])}>全部 <ChevronRight size={15} /></button>
              </header>
              <div className={styles.knowledgeList}>
                {healthKnowledge.slice(0, 3).map((item, index) => (
                  <button type="button" key={item.id} onClick={() => setKnowledgeOpen(item)}>
                    <span className={styles.knowledgeThumb}>
                      <Image src={index === 1 ? springTea : morningScene} alt="" fill sizes="72px" />
                    </span>
                    <span>
                      <strong>{item.title}</strong>
                      <small>{item.eyebrow} · 点击学习</small>
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section className={styles.healthTipCard}>
              <span><Leaf size={18} fill="currentColor" /> 今日健康贴士</span>
              <h2>清淡饮茶，舒缓身心</h2>
              <p>多喝水、多走动，给自己一点慢时间。</p>
              <button type="button" onClick={() => setKnowledgeOpen(healthKnowledge[3])}>
                查看详情 <ChevronRight size={14} />
              </button>
              <Image src={teaSeedling} alt="" sizes="130px" />
            </section>

            <Link className={styles.weekPlanCard} href="/tea-growth#today-tasks">
              <Image src={teaSeedling} alt="" sizes="68px" />
              <span>
                <strong>一周健康打卡计划</strong>
                <small>7 天养成好习惯</small>
              </span>
              <CalendarDays size={42} />
            </Link>
          </aside>
        </div>

        <footer className={styles.contentFoot}>
          茶馆内角色化内容用于功能展示；健康知识不替代专业诊疗。
        </footer>
      </div>

      <nav className={styles.bottomNav} aria-label="主要导航">
        {/* The double-leaf homepage lives outside this app's /boss basePath. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/"><span><Home size={22} /></span>首页</a>
        <Link href="/tea-growth"><span><Wheat size={22} /></span>农作物</Link>
        <Link className={styles.bottomNavActive} href="/social-teahouse" aria-current="page">
          <span><Coffee size={23} /></span>社交茶馆
        </Link>
        <a href="#profile"><span><UserRound size={22} /></span>我的</a>
      </nav>

      {composerOpen ? (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={() => setComposerOpen(false)}>
          <section
            className={styles.composerSheet}
            role="dialog"
            aria-modal="true"
            aria-labelledby="composer-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header>
              <button type="button" aria-label="关闭" onClick={() => setComposerOpen(false)}><X size={20} /></button>
              <div>
                <span>端一杯新话题上桌</span>
                <h2 id="composer-title">分享此刻</h2>
              </div>
              <UserAvatar mine size="small" />
            </header>
            <form onSubmit={submitPost}>
              <textarea
                autoFocus
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={240}
                placeholder="今天有什么值得被记住的小事？"
              />
              <div className={styles.composerTasks}>
                <span>顺便绑定打卡</span>
                <div>
                  {(Object.keys(taskLabels) as HealthTaskId[]).map((taskId) => {
                    const Icon = taskIcons[taskId];
                    return (
                      <button
                        className={selectedTask === taskId ? styles.composerTaskActive : ""}
                        type="button"
                        key={taskId}
                        onClick={() => setSelectedTask((current) => (current === taskId ? "" : taskId))}
                      >
                        <Icon size={14} /> {taskLabels[taskId]}
                        {healthState.taskCompletion[taskId] ? <Check size={13} /> : null}
                      </button>
                    );
                  })}
                </div>
              </div>
              <footer>
                <span>{draft.length}/240</span>
                <button type="submit" disabled={!draft.trim()}><Send size={16} /> 放到茶桌上</button>
              </footer>
            </form>
          </section>
        </div>
      ) : null}

      {knowledgeOpen ? <KnowledgeDialog item={knowledgeOpen} onClose={() => setKnowledgeOpen(null)} /> : null}

      {toast ? (
        <div className={styles.toast} role="status"><CheckCircle2 size={17} /> {toast}</div>
      ) : null}
    </main>
  );
}
