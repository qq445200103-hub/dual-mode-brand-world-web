"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { demoArticle, demoConversations, demoPosts, demoRewards, demoTasks, demoUser, demoTeaTables, teaCultureLevels, teaPlantStages } from "@/data/demo";
import { demoService } from "@/services/demoService";
import type { AppTab, CommunityPost, HealthTask, PrivateConversation, ResourceKind, Reward, TeaTable, ThemeMode, VerificationMethod } from "@/types";

const STORAGE_KEY = "xiaochaling-unified-demo-v2";

interface LevelUpState { from: string; to: string; }
interface ToastState { id: number; message: string; }

interface DemoState {
  hydrated: boolean;
  theme: ThemeMode;
  activeTab: AppTab;
  growthValue: number;
  hydration: number;
  hydrationUpdatedAt: string | null;
  lastWateredAt: string | null;
  seedlingMuted: boolean;
  streakDays: number;
  trustedDays: number;
  resources: Record<ResourceKind, number>;
  tasks: HealthTask[];
  posts: CommunityPost[];
  tables: TeaTable[];
  conversations: PrivateConversation[];
  savedArticle: boolean;
  currentRoomId: string | null;
  dailyStreakAwarded: boolean;
  levelUp: LevelUpState | null;
  toast: ToastState | null;
}

interface DemoStore extends DemoState {
  user: typeof demoUser;
  rewards: Reward[];
  article: typeof demoArticle;
  setTheme: (theme: ThemeMode) => void;
  setActiveTab: (tab: AppTab) => void;
  completeTask: (taskId: string, method: VerificationMethod) => void;
  updateReminder: (taskId: string, enabled: boolean, time: string) => void;
  useResource: (kind: ResourceKind) => boolean;
  setSeedlingMuted: (muted: boolean) => void;
  clearLevelUp: () => void;
  showToast: (message: string) => void;
  toggleArticle: () => void;
  publishPost: (content: string, mood: string, anonymous: boolean) => void;
  toggleLike: (postId: string) => void;
  toggleSavePost: (postId: string) => void;
  addComment: (postId: string, content: string) => void;
  deletePost: (postId: string) => void;
  joinTable: (tableId: string) => void;
  leaveTable: () => void;
  sendChat: (tableId: string, content: string) => Promise<void>;
  resetDemo: () => void;
}

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const initialState = (initialTab: AppTab = "today"): DemoState => ({
  hydrated: false,
  theme: "day",
  activeTab: initialTab,
  growthValue: demoUser.growthValue,
  hydration: 62,
  hydrationUpdatedAt: null,
  lastWateredAt: null,
  seedlingMuted: false,
  streakDays: demoUser.streakDays,
  trustedDays: demoUser.trustedDays,
  resources: { dew: 0, sunlight: 1, nutrient: 1 },
  tasks: clone(demoTasks),
  posts: clone(demoPosts),
  tables: clone(demoTeaTables),
  conversations: clone(demoConversations),
  savedArticle: false,
  currentRoomId: null,
  dailyStreakAwarded: false,
  levelUp: null,
  toast: null,
});

const currentLevelName = (value: number) => [...teaCultureLevels].reverse().find((level) => value >= level.threshold)?.name ?? teaCultureLevels[0].name;

const DemoStoreContext = createContext<DemoStore | null>(null);

const restoredHydration = (saved: Partial<DemoState>) => {
  const value = Math.min(100, Math.max(0, saved.hydration ?? 62));
  const anchor = saved.hydrationUpdatedAt ?? saved.lastWateredAt;
  if (!anchor) return value;
  const anchorTime = new Date(anchor).getTime();
  if (!Number.isFinite(anchorTime)) return value;
  const elapsedHours = Math.max(0, (Date.now() - anchorTime) / 3_600_000);
  return Math.max(18, Math.round(value - elapsedHours * 1.5));
};

export function DemoStoreProvider({ children, initialTab }: { children: React.ReactNode; initialTab?: AppTab }) {
  const [state, setState] = useState<DemoState>(() => initialState(initialTab));
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setState((prev) => ({ ...prev, toast: { id: Date.now(), message } }));
    toastTimer.current = setTimeout(() => setState((prev) => ({ ...prev, toast: null })), 2600);
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<DemoState>;
        setState((prev) => ({
          ...prev,
          ...parsed,
          hydration: restoredHydration(parsed),
          hydrationUpdatedAt: new Date().toISOString(),
          activeTab: initialTab ?? parsed.activeTab ?? prev.activeTab,
          theme: "day",
          hydrated: true,
          toast: null,
          levelUp: null,
        }));
      } else {
        setState((prev) => ({
          ...prev,
          theme: "day",
          activeTab: initialTab ?? "today",
          hydrated: true,
        }));
      }
    } catch {
      setState((prev) => ({ ...prev, hydrated: true }));
    }
  }, [initialTab]);

  useEffect(() => {
    if (!state.hydrated) return;
    const persisted: Partial<DemoState> = { ...state };
    delete persisted.hydrated;
    delete persisted.toast;
    delete persisted.levelUp;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
  }, [state]);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({ ...prev, theme, activeTab: theme === "night" ? "teahouse" : prev.activeTab === "teahouse" ? "today" : prev.activeTab }));
  }, []);

  const setActiveTab = useCallback((activeTab: AppTab) => {
    setState((prev) => ({ ...prev, activeTab, theme: "day" }));
  }, []);

  const completeTask = useCallback((taskId: string, method: VerificationMethod) => {
    let gained = 0;
    let resourceLabel = "";
    setState((prev) => {
      const task = prev.tasks.find((item) => item.id === taskId);
      if (!task || task.completed) return prev;
      gained = method === "health" && task.healthGrowthValue ? task.healthGrowthValue : task.growthValue;
      const labels: Record<ResourceKind, string> = { dew: "露水", sunlight: "阳光", nutrient: "养分" };
      resourceLabel = labels[task.resource];
      const nextValue = prev.growthValue + gained;
      const previousLevel = currentLevelName(prev.growthValue);
      const nextLevel = currentLevelName(nextValue);
      const completesToday = prev.tasks.every((item) => item.id === taskId || item.completed);
      const earnsStreak = completesToday && !prev.dailyStreakAwarded;
      return {
        ...prev,
        growthValue: nextValue,
        streakDays: earnsStreak ? prev.streakDays + 1 : prev.streakDays,
        trustedDays: method === "self" ? prev.trustedDays : Math.max(prev.trustedDays, demoUser.trustedDays + 1),
        resources: { ...prev.resources, [task.resource]: prev.resources[task.resource] + task.resourceAmount },
        tasks: prev.tasks.map((item) => item.id === taskId ? { ...item, completed: true, completedBy: method } : item),
        dailyStreakAwarded: prev.dailyStreakAwarded || completesToday,
        levelUp: previousLevel !== nextLevel ? { from: previousLevel, to: nextLevel } : prev.levelUp,
      };
    });
    if (gained) showToast(`记下了这份照顾 · 成长值 +${gained} · ${resourceLabel} +1`);
  }, [showToast]);

  const updateReminder = useCallback((taskId: string, enabled: boolean, time: string) => {
    setState((prev) => ({ ...prev, tasks: prev.tasks.map((task) => task.id === taskId ? { ...task, reminder: { enabled, time } } : task) }));
    showToast(enabled ? `站内模拟提醒已安排在 ${time}` : "已关闭这次模拟提醒");
  }, [showToast]);

  const useResource = useCallback((kind: ResourceKind) => {
    const labels: Record<ResourceKind, string> = { dew: "浇水", sunlight: "晒太阳", nutrient: "施肥" };
    if (state.resources[kind] < 1) {
      showToast("先完成一件小事，收集可用资源");
      return false;
    }
    const gained = kind === "dew" ? 5 : 3;
    const wateredAt = kind === "dew" ? new Date().toISOString() : null;
    setState((prev) => {
      if (prev.resources[kind] < 1) return prev;
      const nextValue = prev.growthValue + gained;
      const previousLevel = currentLevelName(prev.growthValue);
      const nextLevel = currentLevelName(nextValue);
      return {
        ...prev,
        growthValue: nextValue,
        hydration: kind === "dew" ? 100 : prev.hydration,
        hydrationUpdatedAt: kind === "dew" ? wateredAt : prev.hydrationUpdatedAt,
        lastWateredAt: kind === "dew" ? wateredAt : prev.lastWateredAt,
        resources: { ...prev.resources, [kind]: prev.resources[kind] - 1 },
        levelUp: previousLevel !== nextLevel ? { from: previousLevel, to: nextLevel } : prev.levelUp,
      };
    });
    showToast(`${labels[kind]}完成 · 成长值 +${gained}`);
    return true;
  }, [showToast, state.resources]);

  const setSeedlingMuted = useCallback((seedlingMuted: boolean) => {
    setState((prev) => ({ ...prev, seedlingMuted }));
  }, []);

  const updatePost = useCallback((postId: string, updater: (post: CommunityPost) => CommunityPost) => {
    setState((prev) => ({ ...prev, posts: prev.posts.map((post) => post.id === postId ? updater(post) : post) }));
  }, []);

  const publishPost = useCallback((content: string, mood: string, anonymous: boolean) => {
    const post: CommunityPost = { id: `mine-${Date.now()}`, author: anonymous ? "匿名茶友" : demoUser.name, avatarText: anonymous ? "茶" : demoUser.avatar, level: currentLevelName(state.growthValue), createdAt: "刚刚", content, mood, likes: 0, liked: false, saved: false, anonymous, mine: true, comments: [] };
    setState((prev) => ({ ...prev, posts: [post, ...prev.posts] }));
    showToast("分享已放上茶桌，愿它被温柔看见");
  }, [showToast, state.growthValue]);

  const toggleLike = useCallback((postId: string) => updatePost(postId, (post) => ({ ...post, liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) })), [updatePost]);
  const toggleSavePost = useCallback((postId: string) => { updatePost(postId, (post) => ({ ...post, saved: !post.saved })); showToast("收藏状态已更新"); }, [showToast, updatePost]);
  const addComment = useCallback((postId: string, content: string) => updatePost(postId, (post) => ({ ...post, comments: [...post.comments, { id: `comment-${Date.now()}`, author: "我", content, createdAt: "刚刚", mine: true }] })), [updatePost]);
  const deletePost = useCallback((postId: string) => { setState((prev) => ({ ...prev, posts: prev.posts.filter((post) => post.id !== postId || !post.mine) })); showToast("已删除这条演示动态"); }, [showToast]);

  const joinTable = useCallback((tableId: string) => setState((prev) => ({ ...prev, currentRoomId: tableId })), []);
  const leaveTable = useCallback(() => setState((prev) => ({ ...prev, currentRoomId: null })), []);
  const sendChat = useCallback(async (tableId: string, content: string) => {
    const mine = { id: `mine-${Date.now()}`, sender: "我", content, createdAt: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }), mine: true };
    setState((prev) => ({ ...prev, tables: prev.tables.map((table) => table.id === tableId ? { ...table, messages: [...table.messages, mine] } : table) }));
    const response = await demoService.send(tableId, content);
    setState((prev) => ({ ...prev, tables: prev.tables.map((table) => table.id === tableId ? { ...table, messages: [...table.messages, response] } : table) }));
  }, []);

  const resetDemo = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setState({ ...initialState(initialTab), hydrated: true });
    showToast("比赛演示数据已回到最佳起点");
  }, [initialTab, showToast]);

  const value = useMemo<DemoStore>(() => ({
    ...state,
    user: demoUser,
    rewards: demoRewards,
    article: demoArticle,
    setTheme,
    setActiveTab,
    completeTask,
    updateReminder,
    useResource,
    setSeedlingMuted,
    clearLevelUp: () => setState((prev) => ({ ...prev, levelUp: null })),
    showToast,
    toggleArticle: () => { setState((prev) => ({ ...prev, savedArticle: !prev.savedArticle })); showToast(state.savedArticle ? "已取消收藏" : "已收藏今日知识"); },
    publishPost,
    toggleLike,
    toggleSavePost,
    addComment,
    deletePost,
    joinTable,
    leaveTable,
    sendChat,
    resetDemo,
  }), [state, setTheme, setActiveTab, completeTask, updateReminder, useResource, setSeedlingMuted, showToast, publishPost, toggleLike, toggleSavePost, addComment, deletePost, joinTable, leaveTable, sendChat, resetDemo]);

  return <DemoStoreContext.Provider value={value}>{children}</DemoStoreContext.Provider>;
}

export function useDemoStore() {
  const store = useContext(DemoStoreContext);
  if (!store) throw new Error("useDemoStore must be used inside DemoStoreProvider");
  return store;
}

export function getGrowthMeta(value: number) {
  const levelIndex = teaCultureLevels.findLastIndex((level) => value >= level.threshold);
  const level = teaCultureLevels[Math.max(0, levelIndex)];
  const nextLevel = teaCultureLevels[levelIndex + 1] ?? level;
  const plantStageIndex = teaPlantStages.findLastIndex((stage) => value >= stage.threshold);
  return { level, nextLevel, plantStage: teaPlantStages[Math.max(0, plantStageIndex)], plantStageIndex: Math.max(0, plantStageIndex) };
}
