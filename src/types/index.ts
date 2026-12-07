export type ThemeMode = "day" | "night";
export type AppTab =
  | "life"
  | "today"
  | "garden"
  | "knowledge"
  | "teahouse"
  | "profile"
  | "work"
  | "tea";
export type ResourceKind = "dew" | "sunlight" | "nutrient";
export type VerificationMethod = "self" | "photo" | "health";

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  streakDays: number;
  trustedDays: number;
  growthValue: number;
  joinedAt: string;
}

export interface ReminderSetting { enabled: boolean; time: string; }

export interface HealthTask {
  id: string;
  title: string;
  time: string;
  description: string;
  duration: string;
  growthValue: number;
  healthGrowthValue?: number;
  resource: ResourceKind;
  resourceAmount: number;
  verificationMethods: VerificationMethod[];
  completed: boolean;
  completedBy?: VerificationMethod;
  reminder: ReminderSetting;
}

export interface GrowthState {
  growthValue: number;
  resources: Record<ResourceKind, number>;
  plantStageIndex: number;
  dailyGrowthCap: number;
}

export interface TeaPlantStage { id: number; name: string; threshold: number; note: string; }
export interface TeaCultureLevel { id: number; name: string; threshold: number; }

export interface Reward {
  id: string;
  title: string;
  type: "digital" | "physical" | "adoption";
  requirement: string;
  description: string;
  unlocked: boolean;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  summary: string;
  readTime: string;
  category: string;
  source: string;
  reviewStatus: string;
  updatedAt: string;
  content: string[];
  caution: string;
}

export interface Comment {
  id: string;
  author: string;
  content: string;
  createdAt: string;
  mine?: boolean;
}

export interface CommunityPost {
  id: string;
  author: string;
  avatarText: string;
  level: string;
  createdAt: string;
  content: string;
  mood: string;
  likes: number;
  liked: boolean;
  saved: boolean;
  anonymous?: boolean;
  mine?: boolean;
  comments: Comment[];
}

export interface ChatMessage {
  id: string;
  sender: string;
  content: string;
  createdAt: string;
  mine?: boolean;
  host?: boolean;
}

export interface TeaTable {
  id: string;
  title: string;
  online: number;
  host: string;
  description: string;
  question: string;
  messages: ChatMessage[];
}

export interface PrivateConversation {
  id: string;
  contact: string;
  avatarText: string;
  unread: number;
  blocked: boolean;
  messages: ChatMessage[];
}

export interface ReportRequest { targetType: "post" | "message" | "user"; targetId: string; reason: string; }

export interface RealTeaTreeArchive {
  id: string;
  serialNumber: string;
  location: string;
  variety: string;
  seasonalRecords: string[];
  harvestRecords: string[];
  annualRights: string[];
}
