import "server-only";

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type {
  CommunityComment,
  CommunityPost,
} from "@/lib/social-teahouse-fixtures";

export interface StoredCommunityComment {
  id: string;
  authorId: string;
  content: string;
  publishAt: string;
}

export interface StoredCommunityPost {
  id: string;
  authorId: string;
  topic: string;
  content: string;
  detail: string;
  tags: string[];
  badge: string;
  publishAt: string;
  likeTarget: number;
  likeWindowMinutes: number;
  comments: StoredCommunityComment[];
}

export interface CommunityDailyBatch {
  date: string;
  createdAt: string;
  model: string;
  posts: StoredCommunityPost[];
}

interface CommunityStoreFile {
  version: 1;
  batches: CommunityDailyBatch[];
}

const EMPTY_STORE: CommunityStoreFile = {
  version: 1,
  batches: [],
};

function getStorePath() {
  const configuredPath = process.env.XCL_COMMUNITY_STORE_PATH?.trim();
  return configuredPath
    ? path.resolve(configuredPath)
    : path.join(process.cwd(), "data", "social-teahouse-generated.json");
}

async function readStore(): Promise<CommunityStoreFile> {
  try {
    const contents = await readFile(getStorePath(), "utf8");
    const parsed = JSON.parse(contents) as Partial<CommunityStoreFile>;

    if (parsed.version !== 1 || !Array.isArray(parsed.batches)) {
      throw new Error("Unsupported social teahouse store format.");
    }

    return {
      version: 1,
      batches: parsed.batches,
    };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return EMPTY_STORE;
    }
    throw error;
  }
}

async function writeStore(store: CommunityStoreFile) {
  const storePath = getStorePath();
  const temporaryPath = `${storePath}.${process.pid}.tmp`;

  await mkdir(path.dirname(storePath), { recursive: true });
  await writeFile(temporaryPath, `${JSON.stringify(store, null, 2)}\n`, "utf8");
  await rename(temporaryPath, storePath);
}

export async function hasCommunityBatch(date: string) {
  const store = await readStore();
  return store.batches.some((batch) => batch.date === date);
}

export async function saveCommunityBatch(batch: CommunityDailyBatch) {
  const store = await readStore();
  const remainingBatches = store.batches.filter((candidate) => candidate.date !== batch.date);
  const batches = [...remainingBatches, batch]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-30);

  await writeStore({
    version: 1,
    batches,
  });
}

const chinaTimeFormatter = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function getPublishedLikes(
  publishAt: number,
  likeTarget: number,
  likeWindowMinutes: number,
  now: number,
) {
  const elapsed = Math.max(0, now - publishAt);
  const windowMs = Math.max(1, likeWindowMinutes) * 60_000;
  const progress = Math.min(1, elapsed / windowMs);
  return Math.floor(likeTarget * progress);
}

export async function readPublishedCommunityPosts(
  now = Date.now(),
): Promise<CommunityPost[]> {
  const store = await readStore();

  return store.batches
    .flatMap((batch) => batch.posts)
    .filter((post) => new Date(post.publishAt).getTime() <= now)
    .sort(
      (a, b) =>
        new Date(b.publishAt).getTime() - new Date(a.publishAt).getTime(),
    )
    .slice(0, 90)
    .map((post) => {
      const publishAt = new Date(post.publishAt).getTime();
      const publishedComments: CommunityComment[] = post.comments
        .filter((comment) => new Date(comment.publishAt).getTime() <= now)
        .map((comment) => ({
          id: comment.id,
          authorId: comment.authorId,
          content: comment.content,
          time: chinaTimeFormatter.format(new Date(comment.publishAt)),
        }));

      return {
        id: post.id,
        authorId: post.authorId,
        topic: post.topic,
        time: chinaTimeFormatter.format(new Date(post.publishAt)),
        content: post.content,
        detail: post.detail,
        tags: post.tags,
        likes: getPublishedLikes(
          publishAt,
          post.likeTarget,
          post.likeWindowMinutes,
          now,
        ),
        replies: publishedComments.length,
        badge: post.badge || undefined,
        comments: publishedComments,
      };
    });
}
