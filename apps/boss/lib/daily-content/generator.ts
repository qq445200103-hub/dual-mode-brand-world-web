import type { ContentDraft, EnterpriseProduct, EnterpriseProfile } from "./types.ts";

const CONTENT_SCHEMA = {
  type: "object",
  properties: {
    theme: { type: "string" },
    goal: { type: "string" },
    productId: { type: "string" },
    productName: { type: "string" },
    videoScript: {
      type: "object",
      properties: {
        title: { type: "string" },
        durationSeconds: { type: "integer", minimum: 25, maximum: 60 },
        hook: { type: "string" },
        scenes: {
          type: "array",
          minItems: 4,
          maxItems: 7,
          items: {
            type: "object",
            properties: {
              startSecond: { type: "integer", minimum: 0 },
              endSecond: { type: "integer", minimum: 1 },
              visual: { type: "string" },
              narration: { type: "string" },
              subtitle: { type: "string" },
            },
            required: ["startSecond", "endSecond", "visual", "narration", "subtitle"],
            additionalProperties: false,
          },
        },
        closing: { type: "string" },
      },
      required: ["title", "durationSeconds", "hook", "scenes", "closing"],
      additionalProperties: false,
    },
    posts: {
      type: "array",
      minItems: 3,
      maxItems: 3,
      items: {
        type: "object",
        properties: {
          platform: { type: "string", enum: ["朋友圈", "抖音", "小红书"] },
          headline: { type: "string" },
          body: { type: "string" },
          hashtags: { type: "array", minItems: 2, maxItems: 5, items: { type: "string" } },
        },
        required: ["platform", "headline", "body", "hashtags"],
        additionalProperties: false,
      },
    },
    poster: {
      type: "object",
      properties: {
        eyebrow: { type: "string" },
        title: { type: "string" },
        subtitle: { type: "string" },
        footer: { type: "string" },
      },
      required: ["eyebrow", "title", "subtitle", "footer"],
      additionalProperties: false,
    },
    report: {
      type: "object",
      properties: {
        summary: { type: "string" },
        nextRecommendation: { type: "string" },
      },
      required: ["summary", "nextRecommendation"],
      additionalProperties: false,
    },
  },
  required: ["theme", "goal", "productId", "productName", "videoScript", "posts", "poster", "report"],
  additionalProperties: false,
} as const;

function dateIndex(date: string, length: number): number {
  const numeric = Number(date.replaceAll("-", ""));
  return Math.abs(Number.isFinite(numeric) ? numeric : 0) % length;
}

export function selectProduct(profile: EnterpriseProfile, date: string): EnterpriseProduct {
  return profile.products[dateIndex(date, profile.products.length)];
}

function verifiedTemplateFor(product: EnterpriseProduct, profile: EnterpriseProfile): ContentDraft {
  if (product.id === "red-tea") {
    return {
      theme: "送礼，不必说得太满",
      goal: "用产地、汤色和日常礼赠场景建立安化红茶的稳妥认知",
      productId: product.id,
      productName: product.name,
      videoScript: {
        title: "送礼，不必说得太满",
        durationSeconds: 32,
        hook: "好的茶礼，不需要把话说得很满。",
        scenes: [
          { startSecond: 0, endSecond: 5, visual: "安化仙溪茶山晨景，镜头缓慢推进", narration: "好的茶礼，不需要把话说得很满。", subtitle: "一份有来处的茶礼" },
          { startSecond: 5, endSecond: 12, visual: "茶叶采摘与干茶细节", narration: "先看它从哪里来，再看它是否适合真正喝起来。", subtitle: "来自安化仙溪茶山" },
          { startSecond: 12, endSecond: 20, visual: "热水注入，橙红茶汤逐渐显现", narration: "青禾茶业示例贡茶红茶，香气自然，茶汤温暖明亮。", subtitle: "温暖明亮 · 鲜醇甜润" },
          { startSecond: 20, endSecond: 27, visual: "办公室或家庭待客递茶", narration: "用在待客、办公或节庆礼赠，都显得克制而稳妥。", subtitle: "日常饮用 · 待客礼赠" },
          { startSecond: 27, endSecond: 32, visual: "茶汤与品牌标识定格", narration: "青禾茶业示例贡茶，一份有安化地方气质的心意。", subtitle: "青禾茶业示例贡茶" }
        ],
        closing: "青禾茶业示例贡茶，一份有安化地方气质的心意。"
      },
      posts: [
        { platform: "朋友圈", headline: "送礼，不必说得太满", body: "一份稳妥的茶礼，要讲得清来处，也要适合真正喝起来。青禾茶业示例贡茶红茶来自安化仙溪茶山，茶汤温暖明亮，适合日常饮用、待客与礼赠。", hashtags: ["青禾茶业示例贡茶", "安化红茶", "安化茶礼"] },
        { platform: "抖音", headline: "一份有来处的安化茶礼", body: "镜头从仙溪茶山走到一盏橙红茶汤。青禾茶业示例贡茶不靠夸张叫卖，只把产地、风味和适合的饮用场景讲清楚。", hashtags: ["安化红茶", "茶礼", "源头茶企"] },
        { platform: "小红书", headline: "茶礼怎么选，才显得克制又稳妥", body: "选茶礼可以先看三个细节：产地是否讲得清、风味是否适合日常、包装之外有没有真实茶山与茶厂支撑。青禾茶业示例贡茶红茶以温暖明亮的表达，连接办公、待客和节庆礼赠场景。", hashtags: ["茶礼指南", "安化红茶", "青禾茶业示例贡茶"] }
      ],
      poster: { eyebrow: "安化仙溪 · 源头茶企", title: "送礼，不必说得太满", subtitle: "一份有来处、有地方气质的安化茶礼", footer: profile.brandName },
      report: { summary: "今日围绕安化红茶的日常与礼赠场景完成内容包，重点强调真实产地和温暖明亮的品牌感受。", nextRecommendation: "下一次可补充真实礼盒、冲泡与递茶镜头，增强产品辨识度。" }
    };
  }

  if (product.id === "green-tea") {
    return {
      theme: "把安化山野的清爽，留在一杯茶里",
      goal: "用真实茶园和轻饮场景建立安化绿茶的年轻化认知",
      productId: product.id,
      productName: product.name,
      videoScript: {
        title: "一杯茶山里的清风",
        durationSeconds: 30,
        hook: "春日茶山的清新，可以被留在一杯茶里。",
        scenes: [
          { startSecond: 0, endSecond: 5, visual: "安化茶山远景与茶树随风", narration: "春日茶山的清新，可以被留在一杯茶里。", subtitle: "一杯茶山里的清风" },
          { startSecond: 5, endSecond: 11, visual: "手采嫩芽与茶叶入篓", narration: "从安化仙溪的山地茶园出发，先看见一片叶子的来处。", subtitle: "来自安化仙溪茶山" },
          { startSecond: 11, endSecond: 19, visual: "绿茶入杯，茶叶缓慢舒展", narration: "青禾茶业示例贡茶绿茶，茶汤清亮，入口鲜爽。", subtitle: "清亮 · 鲜爽 · 自然" },
          { startSecond: 19, endSecond: 25, visual: "阅读、办公或户外轻饮", narration: "不需要复杂茶席，也能轻松走进安化茶的世界。", subtitle: "适合春夏日常轻饮" },
          { startSecond: 25, endSecond: 30, visual: "茶园与品牌标识收口", narration: "青禾茶业示例贡茶，把山野里的风留在杯中。", subtitle: "青禾茶业示例贡茶" }
        ],
        closing: "青禾茶业示例贡茶，把山野里的风留在杯中。"
      },
      posts: [
        { platform: "朋友圈", headline: "一杯茶山里的清风", body: "从安化仙溪茶山到一杯清亮茶汤，绿茶的表达可以很简单：真实茶园、手采嫩芽、清新鲜爽。青禾茶业示例贡茶，把安化山野的清爽留在日常里。", hashtags: ["青禾茶业示例贡茶", "安化绿茶", "春夏轻饮"] },
        { platform: "抖音", headline: "安化茶不只有厚重的一面", body: "茶树随风、嫩芽入篓、茶叶在杯中舒展。青禾茶业示例贡茶绿茶，用清亮鲜爽的方式打开安化茶山，也把真实茶园带进春夏日常。", hashtags: ["安化绿茶", "茶山日常", "源头茶企"] },
        { platform: "小红书", headline: "年轻茶友也能轻松喝懂的安化茶", body: "喝茶不必一开始就很复杂。先从清爽的绿茶开始，看茶叶舒展，感受茶汤清亮。真实茶园和轻松饮用场景，正是青禾茶业示例贡茶绿茶适合年轻化表达的地方。", hashtags: ["年轻人喝茶", "安化绿茶", "青禾茶业示例贡茶"] }
      ],
      poster: { eyebrow: "安化仙溪 · 山地生态茶", title: "一杯茶山里的清风", subtitle: "清新鲜爽，适合春夏日常轻饮", footer: profile.brandName },
      report: { summary: "今日围绕安化绿茶的清新与轻饮场景完成内容包，强调真实茶园和年轻茶友容易理解的表达。", nextRecommendation: "下一次可补充嫩芽、玻璃杯冲泡和茶叶舒展的近景素材。" }
    };
  }

  return {
    theme: "一杯茶里，有茶山和时间",
    goal: "用真实茶山与茶厂工艺建立安化黑茶的源头信任",
    productId: product.id,
    productName: product.name,
    videoScript: {
      title: "一杯茶里，有茶山和时间",
      durationSeconds: 34,
      hook: "一杯安化黑茶，先从山里开始。",
      scenes: [
        { startSecond: 0, endSecond: 5, visual: "安化山地茶园远景，风吹过茶树", narration: "一杯安化黑茶，先从山里开始。", subtitle: "这杯茶，从安化山里来" },
        { startSecond: 5, endSecond: 12, visual: "茶农采茶，鲜叶进入竹篓", narration: "云雾、坡地、草木和季节，给了茶叶真实的自然底色。", subtitle: "安化仙溪茶山" },
        { startSecond: 12, endSecond: 20, visual: "老茶厂、黑毛茶、竹篓与木质茶仓", narration: "走进源头茶厂，竹篓、茶仓和黑毛茶，不是摆设，是每天发生的生产现场。", subtitle: "源头茶厂 · 传统工艺" },
        { startSecond: 20, endSecond: 28, visual: "黑茶入壶，水汽与茶汤缓慢升起", narration: "青禾茶业示例贡茶把安化黑茶的厚实感，留在一盏适合慢慢品饮的茶汤里。", subtitle: "稳重醇和 · 适合慢饮" },
        { startSecond: 28, endSecond: 34, visual: "茶汤、茶园与品牌标识定格", narration: "一杯茶里，有茶山，也有时间。", subtitle: "青禾茶业示例贡茶" }
      ],
      closing: "一杯茶里，有茶山，也有时间。"
    },
    posts: [
      { platform: "朋友圈", headline: "一杯茶里，有茶山和时间", body: "从安化仙溪茶山到源头茶厂，云雾、竹篓、茶仓和制茶日常，共同讲清一杯茶的来处。青禾茶业示例贡茶不把茶说得喧哗，只把山水、工艺和适合慢慢品饮的安化风味说得真实。", hashtags: ["青禾茶业示例贡茶", "安化黑茶", "源头茶企"] },
      { platform: "抖音", headline: "老茶厂里的时间感", body: "一杯安化黑茶先从山里开始，再走进真实茶厂。镜头里的竹篓、黑毛茶和茶仓，都是青禾茶业示例贡茶每天发生的生产现场。", hashtags: ["安化黑茶", "老茶厂", "传统工艺"] },
      { platform: "小红书", headline: "为什么黑茶内容要拍出时间感", body: "黑茶的厚实，不只来自深色茶汤。茶山、老茶厂、竹篓、木仓和慢慢升起的水汽，才构成完整的安化气质。青禾茶业示例贡茶用真实场景，让一杯茶的来处更容易被看见。", hashtags: ["安化黑茶", "茶文化", "青禾茶业示例贡茶"] }
    ],
    poster: { eyebrow: "安化仙溪 · 源头茶企", title: "一杯茶里，有茶山和时间", subtitle: "真实茶园 · 传统工艺 · 安化风味", footer: profile.brandName },
    report: { summary: "今日围绕安化黑茶的源头与时间感完成内容包，重点使用茶山、竹篓、茶仓和茶汤等真实场景建立品牌信任。", nextRecommendation: "下一次可补充茶厂师傅手部、黑毛茶与煮茶水汽的近景素材。" }
  };
}

export function generateVerifiedTemplate(profile: EnterpriseProfile, date: string): ContentDraft {
  return verifiedTemplateFor(selectProduct(profile, date), profile);
}

function outputText(response: unknown): string {
  if (!response || typeof response !== "object") throw new Error("模型返回格式无效");
  const payload = response as { output_text?: unknown; output?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }> };
  if (typeof payload.output_text === "string" && payload.output_text.trim()) return payload.output_text;
  for (const item of payload.output || []) {
    if (item.type !== "message") continue;
    for (const content of item.content || []) if (content.type === "output_text" && content.text) return content.text;
  }
  throw new Error("模型没有返回可解析的结构化正文");
}

export async function generateWithOpenAI(
  profile: EnterpriseProfile,
  date: string,
  feedback: string[],
  env: NodeJS.ProcessEnv = process.env,
): Promise<ContentDraft> {
  const apiKey = env.OPENAI_API_KEY?.trim();
  if (!apiKey) throw new Error("OPENAI_API_KEY 未配置");
  const product = selectProduct(profile, date);
  const prompt = [
    `为 ${profile.brandName} 生成 ${date} 的每日内容包。`,
    `今日产品方向：${JSON.stringify(product)}。`,
    `只可使用这些已核实事实：${profile.verifiedFacts.join("；")}。`,
    `品牌语气：${profile.tone.join("、")}。`,
    `必须遵守：${profile.contentPrinciples.join("；")}。`,
    "交付必须是：一条25至60秒短视频脚本、一张模板海报的短文案、朋友圈/抖音/小红书各一条发布文案、日报摘要和下一步建议。",
    "不要写价格、库存、联系电话、资质、奖项、等级、销量或医疗保健功效。",
    feedback.length ? `上一次质检问题，必须逐项修正：${feedback.join("；")}` : "首次生成，请确保所有内容可直接进入规则质检。",
  ].join("\n");
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: env.XCL_DAILY_CONTENT_MODEL?.trim() || "gpt-5.6-luna",
      store: false,
      safety_identifier: `xcl-${profile.id}`,
      reasoning: { effort: "low" },
      input: [
        { role: "developer", content: "你是传统茶企内容员工。事实准确和广告合规优先于创意；只输出给定 JSON Schema。" },
        { role: "user", content: prompt },
      ],
      text: { format: { type: "json_schema", name: "daily_content_package", strict: true, schema: CONTENT_SCHEMA } },
    }),
    signal: AbortSignal.timeout(45_000),
  });
  if (!response.ok) throw new Error(`OpenAI 内容生成失败（HTTP ${response.status}）`);
  return JSON.parse(outputText(await response.json())) as ContentDraft;
}
