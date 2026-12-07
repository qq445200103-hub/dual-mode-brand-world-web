import type { ChatMessage, Comment, CommunityPost, GrowthState, HealthTask, KnowledgeArticle, PrivateConversation, RealTeaTreeArchive, ReportRequest, Reward, VerificationMethod } from "@/types";

export interface TaskRecordGateway { record(task: HealthTask, method: VerificationMethod): Promise<{ accepted: boolean; trusted: boolean }>; }
export interface HealthPlatformGateway { connect(provider: string): Promise<{ connected: boolean; steps: number; minutes: number }>; }
export interface ChatGateway { send(roomId: string, content: string): Promise<ChatMessage>; }
export interface ModerationGateway { report(request: ReportRequest): Promise<{ received: boolean }>; }
export interface PhotoVerificationGateway { verify(file: File): Promise<{ accepted: boolean; previewUrl: string; uploaded: false }>; }
export interface GrowthGateway { getGrowth(userId: string): Promise<GrowthState>; recordGrowth(userId: string, amount: number): Promise<GrowthState>; }
export interface RewardGateway { list(userId: string): Promise<Reward[]>; requestClaim(rewardId: string): Promise<{ submitted: boolean; requiresReview: true }>; }
export interface RealTeaTreeGateway { getArchive(userId: string): Promise<RealTeaTreeArchive | null>; requestAnnualAdoption(userId: string): Promise<{ submitted: boolean; ownershipTransferred: false }>; }
export interface CommunityGateway { listPosts(): Promise<CommunityPost[]>; createPost(content: string): Promise<CommunityPost>; addComment(postId: string, content: string): Promise<Comment>; }
export interface PrivateMessageGateway { listConversations(): Promise<PrivateConversation[]>; sendMessage(conversationId: string, content: string): Promise<ChatMessage>; blockUser(userId: string): Promise<void>; }
export interface ContentReviewGateway { getDailyArticle(): Promise<KnowledgeArticle>; review(articleId: string): Promise<{ approved: boolean }>; }

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const demoService: TaskRecordGateway & HealthPlatformGateway & ChatGateway & ModerationGateway = {
  async record(_task, method) { await delay(320); return { accepted: true, trusted: method !== "self" }; },
  async connect(provider) { void provider; await delay(750); return { connected: true, steps: 4862, minutes: 24 }; },
  async send(_roomId, content) { await delay(580); return { id: `host-${Date.now()}`, sender: "小茶灵", content: `听见了。${content.length > 18 ? "能把这件事说出来，本身就是一次整理。" : "这件小事，值得被好好放在今晚。"}`, createdAt: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }), host: true }; },
  async report(request) { void request; await delay(300); return { received: true }; },
};

// Future adapters replace demoService with authenticated API implementations for
// health records, photo review, rewards, tree archives, moderation and realtime chat.
