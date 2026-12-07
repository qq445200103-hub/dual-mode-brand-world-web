import "server-only";

import { createHash } from "node:crypto";
import {
  fixturePosts,
  fixtureUsers,
} from "@/lib/social-teahouse-fixtures";
import {
  hasCommunityBatch,
  saveCommunityBatch,
  type CommunityDailyBatch,
  type StoredCommunityPost,
} from "@/lib/social-teahouse-store";

const DAILY_POST_COUNT = 30;
const COMMUNITY_TOPICS = [
  "今日打卡",
  "一杯好茶",
  "认真吃饭",
  "动一动",
  "好好睡觉",
  "茶友闲聊",
  "松弛一下",
] as const;

interface GeneratedCommentDraft {
  content: string;
  delayMinutes: number;
}

interface GeneratedPostDraft {
  topic: (typeof COMMUNITY_TOPICS)[number];
  content: string;
  detail: string;
  tags: string[];
  badge: string;
  likeTarget: number;
  likeWindowMinutes: number;
  comments: GeneratedCommentDraft[];
}

interface GeneratedBatchDraft {
  posts: GeneratedPostDraft[];
}

interface OpenAIResponsePayload {
  output_text?: string;
  output?: Array<{
    type?: string;
    content?: Array<{
      type?: string;
      text?: string;
      refusal?: string;
    }>;
  }>;
  error?: {
    message?: string;
  };
}

const generatedBatchSchema = {
  type: "object",
  properties: {
    posts: {
      type: "array",
      minItems: DAILY_POST_COUNT,
      maxItems: DAILY_POST_COUNT,
      items: {
        type: "object",
        properties: {
          topic: {
            type: "string",
            enum: COMMUNITY_TOPICS,
          },
          content: {
            type: "string",
          },
          detail: {
            type: "string",
          },
          tags: {
            type: "array",
            minItems: 2,
            maxItems: 2,
            items: {
              type: "string",
            },
          },
          badge: {
            type: "string",
          },
          likeTarget: {
            type: "integer",
            minimum: 8,
            maximum: 120,
          },
          likeWindowMinutes: {
            type: "integer",
            minimum: 120,
            maximum: 720,
          },
          comments: {
            type: "array",
            minItems: 2,
            maxItems: 3,
            items: {
              type: "object",
              properties: {
                content: {
                  type: "string",
                },
                delayMinutes: {
                  type: "integer",
                  minimum: 10,
                  maximum: 240,
                },
              },
              required: ["content", "delayMinutes"],
              additionalProperties: false,
            },
          },
        },
        required: [
          "topic",
          "content",
          "detail",
          "tags",
          "badge",
          "likeTarget",
          "likeWindowMinutes",
          "comments",
        ],
        additionalProperties: false,
      },
    },
  },
  required: ["posts"],
  additionalProperties: false,
} as const;

const blockedContent =
  /(根治|治愈疾病|保证疗效|替代药物|停止用药|加微信|私聊购买|稳赚|返利|诊断为)/;

function getChinaDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function normalizeContent(value: string) {
  return value.replace(/[\s，。！？、；：,.!?;:]/g, "").toLowerCase();
}

function ensureText(value: unknown, field: string, min: number, max: number) {
  if (typeof value !== "string") {
    throw new Error(`Generated ${field} is not text.`);
  }

  const text = value.trim();
  if (text.length < min || text.length > max || blockedContent.test(text)) {
    throw new Error(`Generated ${field} failed content review.`);
  }
  return text;
}

function ensureInteger(
  value: unknown,
  field: string,
  minimum: number,
  maximum: number,
) {
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < minimum ||
    value > maximum
  ) {
    throw new Error(`Generated ${field} is outside the allowed range.`);
  }
  return value;
}

function validateGeneratedBatch(value: unknown): GeneratedBatchDraft {
  if (!value || typeof value !== "object") {
    throw new Error("The generated community batch is not an object.");
  }

  const posts = (value as { posts?: unknown }).posts;
  if (!Array.isArray(posts) || posts.length !== DAILY_POST_COUNT) {
    throw new Error(`The generated batch must contain ${DAILY_POST_COUNT} posts.`);
  }

  const existingContent = new Set(fixturePosts.map((post) => normalizeContent(post.content)));
  const generatedContent = new Set<string>();

  const validatedPosts = posts.map((candidate, index): GeneratedPostDraft => {
    if (!candidate || typeof candidate !== "object") {
      throw new Error(`Generated post ${index + 1} is invalid.`);
    }

    const post = candidate as Record<string, unknown>;
    if (
      typeof post.topic !== "string" ||
      !COMMUNITY_TOPICS.includes(post.topic as GeneratedPostDraft["topic"])
    ) {
      throw new Error(`Generated post ${index + 1} has an unsupported topic.`);
    }

    const content = ensureText(post.content, "post content", 18, 72);
    const normalized = normalizeContent(content);
    if (existingContent.has(normalized) || generatedContent.has(normalized)) {
      throw new Error(`Generated post ${index + 1} duplicates existing content.`);
    }
    generatedContent.add(normalized);

    if (!Array.isArray(post.tags) || post.tags.length !== 2) {
      throw new Error(`Generated post ${index + 1} must have two tags.`);
    }

    if (!Array.isArray(post.comments) || post.comments.length < 2 || post.comments.length > 3) {
      throw new Error(`Generated post ${index + 1} must have two or three comments.`);
    }

    const comments = post.comments.map((candidateComment, commentIndex) => {
      if (!candidateComment || typeof candidateComment !== "object") {
        throw new Error(
          `Generated comment ${commentIndex + 1} on post ${index + 1} is invalid.`,
        );
      }
      const comment = candidateComment as Record<string, unknown>;
      return {
        content: ensureText(comment.content, "comment", 6, 42),
        delayMinutes: ensureInteger(
          comment.delayMinutes,
          "comment delay",
          10,
          240,
        ),
      };
    });

    return {
      topic: post.topic as GeneratedPostDraft["topic"],
      content,
      detail: ensureText(post.detail, "post detail", 18, 90),
      tags: post.tags.map((tag) => ensureText(tag, "tag", 2, 12)),
      badge:
        typeof post.badge === "string" && post.badge.trim()
          ? ensureText(post.badge, "badge", 2, 14)
          : "",
      likeTarget: ensureInteger(post.likeTarget, "like target", 8, 120),
      likeWindowMinutes: ensureInteger(
        post.likeWindowMinutes,
        "like window",
        120,
        720,
      ),
      comments,
    };
  });

  return { posts: validatedPosts };
}

function extractOutputText(payload: OpenAIResponsePayload) {
  if (payload.output_text) return payload.output_text;

  for (const item of payload.output ?? []) {
    for (const content of item.content ?? []) {
      if (content.type === "refusal") {
        throw new Error("The model declined to generate the community batch.");
      }
      if (content.type === "output_text" && content.text) {
        return content.text;
      }
    }
  }

  throw new Error("The model response did not include structured output.");
}

async function requestGeneratedBatch(model: string, apiKey: string) {
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      store: false,
      max_output_tokens: 16_000,
      input: [
        {
          role: "system",
          content:
            "你为“小茶灵”角色化茶生活社区创作中文短帖。所有账号与互动均为虚构展示角色，不得声称是真实人物、真实见证或真实运营数据。内容应自然、温暖、具体，围绕饮水、清淡饮茶、均衡饮食、日常活动、规律作息和情绪放松。不得提供诊断、治疗、疗效承诺、产品推销、联系方式或投资信息。评论需要像茶友之间简短友善的回应。只输出符合给定 JSON Schema 的数据。",
        },
        {
          role: "user",
          content:
            "生成今天的 30 条社区短帖。每条主题和措辞都要有明显差异，正文像真实生活片段但不要冒充真实用户见证；detail 补充一个具体细节；tags 恰好两个；badge 没有合适内容时返回空字符串；每条附 2 到 3 条不同语气的简短评论，以及适度的点赞目标和互动时间窗口。",
        },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "xiaochaling_daily_community_batch",
          strict: true,
          schema: generatedBatchSchema,
        },
      },
    }),
  });

  const payload = (await response.json()) as OpenAIResponsePayload;
  if (!response.ok) {
    throw new Error(
      `OpenAI generation failed with status ${response.status}: ${
        payload.error?.message ?? "unknown error"
      }`,
    );
  }

  return validateGeneratedBatch(JSON.parse(extractOutputText(payload)));
}

function numberFromSeed(seed: string) {
  return Number.parseInt(
    createHash("sha256").update(seed).digest("hex").slice(0, 8),
    16,
  );
}

function fixtureAuthorId(seed: number, index: number) {
  const userNumber = ((seed + index * 17) % fixtureUsers.length) + 1;
  return `fixture-user-${String(userNumber).padStart(3, "0")}`;
}

function chinaDateAtMinute(date: string, minute: number) {
  const dayStart = new Date(`${date}T00:00:00+08:00`).getTime();
  return new Date(dayStart + minute * 60_000);
}

function buildStoredPosts(date: string, draft: GeneratedBatchDraft): StoredCommunityPost[] {
  const seed = numberFromSeed(date);

  return draft.posts.map((post, index) => {
    const publishMinute = 6 * 60 + 20 + index * 31 + ((seed + index * 11) % 9);
    const publishAt = chinaDateAtMinute(date, publishMinute);
    const authorId = fixtureAuthorId(seed, index);
    const postId = `scheduled-${date}-${String(index + 1).padStart(2, "0")}`;

    return {
      id: postId,
      authorId,
      topic: post.topic,
      content: post.content,
      detail: post.detail,
      tags: post.tags,
      badge: post.badge,
      publishAt: publishAt.toISOString(),
      likeTarget: post.likeTarget,
      likeWindowMinutes: post.likeWindowMinutes,
      comments: post.comments.map((comment, commentIndex) => {
        let commentAuthorId = fixtureAuthorId(seed + 37, index * 3 + commentIndex);
        if (commentAuthorId === authorId) {
          commentAuthorId = fixtureAuthorId(seed + 73, index * 3 + commentIndex);
        }

        return {
          id: `${postId}-comment-${commentIndex + 1}`,
          authorId: commentAuthorId,
          content: comment.content,
          publishAt: new Date(
            publishAt.getTime() + comment.delayMinutes * 60_000,
          ).toISOString(),
        };
      }),
    };
  });
}

export async function generateDailyCommunityBatch(options?: {
  date?: string;
  now?: Date;
}) {
  const date = options?.date ?? getChinaDate(options?.now);
  if (await hasCommunityBatch(date)) {
    return {
      status: "already-generated" as const,
      date,
      count: DAILY_POST_COUNT,
    };
  }

  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  const model = process.env.XCL_COMMUNITY_OPENAI_MODEL?.trim() || "gpt-5.6";
  const draft = await requestGeneratedBatch(model, apiKey);
  const batch: CommunityDailyBatch = {
    date,
    createdAt: new Date().toISOString(),
    model,
    posts: buildStoredPosts(date, draft),
  };

  await saveCommunityBatch(batch);

  return {
    status: "generated" as const,
    date,
    count: batch.posts.length,
    model,
  };
}
