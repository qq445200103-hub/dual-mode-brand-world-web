import type { HealthTaskId } from "@/lib/health-checkin-store";

/**
 * Local fixture content for development and judging builds.
 * These profiles and interactions are deterministic synthetic seed data.
 * Replace this module with authenticated community APIs before production operation.
 */

export interface FixtureUser {
  id: string;
  name: string;
  initials: string;
  bio: string;
  avatarTone: string;
  level: number;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  topic: string;
  time: string;
  content: string;
  detail?: string;
  tags: readonly string[];
  likes: number;
  replies: number;
  badge?: string;
  checkinTask?: HealthTaskId;
  checkinLabel?: string;
  comments?: readonly CommunityComment[];
}

export interface CommunityComment {
  id: string;
  authorId: string;
  content: string;
  time: string;
}

export interface HealthKnowledge {
  id: string;
  eyebrow: string;
  title: string;
  summary: string;
  action: string;
  metric: string;
  source: string;
  sourceUrl: string;
  tone: "fern" | "sun" | "sky" | "berry";
}

const namePrefixes = [
  "春山",
  "白露",
  "清溪",
  "南枝",
  "晚晴",
  "青禾",
  "木棉",
  "松风",
  "云岫",
  "月芽",
  "小满",
  "竹影",
] as const;

const nameSuffixes = [
  "慢慢",
  "茶茶",
  "阿暖",
  "叶子",
  "小圆",
  "晴子",
  "星芽",
  "新雨",
  "小禾",
  "听风",
  "小岚",
  "露白",
  "安然",
  "初夏",
  "小满",
  "朝朝",
  "桃桃",
  "清和",
  "小云",
  "一木",
] as const;

const bios = [
  "把小习惯养成大森林",
  "偏爱清晨散步和淡茶",
  "正在练习十点半睡觉",
  "今天也要记得喝水",
  "一日三餐，好好生活",
  "养茶苗，也养自己",
] as const;

const avatarTones = [
  "linear-gradient(145deg, #d9e9b7, #88ad69)",
  "linear-gradient(145deg, #f0d7ad, #c48b62)",
  "linear-gradient(145deg, #d3e8e7, #72a7a7)",
  "linear-gradient(145deg, #ead9e8, #af7ca8)",
  "linear-gradient(145deg, #e3e0b4, #9fa46a)",
  "linear-gradient(145deg, #d9dff0, #8492bb)",
] as const;

export const fixtureUsers: readonly FixtureUser[] = Array.from({ length: 240 }, (_, index) => {
  const prefix = namePrefixes[index % namePrefixes.length];
  const suffix = nameSuffixes[Math.floor(index / namePrefixes.length) % nameSuffixes.length];
  const duplicateRound = Math.floor(index / (namePrefixes.length * nameSuffixes.length));
  const name = duplicateRound ? `${prefix}${suffix}${duplicateRound + 1}` : `${prefix}${suffix}`;

  return {
    id: `fixture-user-${String(index + 1).padStart(3, "0")}`,
    name,
    initials: `${prefix[0]}${suffix[0]}`,
    bio: bios[index % bios.length],
    avatarTone: avatarTones[index % avatarTones.length],
    level: (index % 9) + 1,
  };
});

const featuredFixturePosts: readonly CommunityPost[] = [
  {
    id: "morning-water",
    authorId: "fixture-user-006",
    topic: "今日打卡",
    time: "08:16",
    content: "起床后的第一杯温水完成，给今天按下一个轻轻的开始键。",
    detail: "没有追求一口气喝完，慢慢喝完一杯，茶苗也亮了一片新叶。",
    tags: ["晨间仪式", "喝水"],
    likes: 36,
    replies: 8,
    badge: "连续 21 天",
    checkinTask: "warm-water",
    checkinLabel: "温水打卡",
  },
  {
    id: "lunch-walk",
    authorId: "fixture-user-019",
    topic: "动一动",
    time: "12:42",
    content: "午饭后没有立刻坐回工位，绕着街区走了十分钟。",
    detail: "阳光很软，回来后脑子也清爽了。准备把这条小路线存成我的午间习惯。",
    tags: ["饭后走走", "轻运动"],
    likes: 52,
    replies: 14,
    badge: "散步同好",
    checkinTask: "short-walk",
    checkinLabel: "散步打卡",
  },
  {
    id: "tea-note",
    authorId: "fixture-user-028",
    topic: "一杯好茶",
    time: "14:08",
    content: "今天的第一泡是淡淡的茉莉香，给自己留了完整的三分钟。",
    detail: "不赶时间，只看茶叶慢慢舒展。喝茶也可以是一段把注意力带回来的休息。",
    tags: ["今日茶单", "三分钟休息"],
    likes: 41,
    replies: 11,
    checkinTask: "first-tea",
    checkinLabel: "喝茶打卡",
  },
  {
    id: "sleep-plan",
    authorId: "fixture-user-041",
    topic: "好好睡觉",
    time: "19:26",
    content: "今晚的约定：22:10 放下手机，22:30 关灯。",
    detail: "先把充电线放到床边够不到的位置，睡前只留一本书和一杯水。",
    tags: ["早睡约定", "睡前准备"],
    likes: 67,
    replies: 23,
    badge: "今晚一起",
    checkinTask: "early-sleep",
    checkinLabel: "早睡打卡",
  },
  {
    id: "plate-colors",
    authorId: "fixture-user-055",
    topic: "认真吃饭",
    time: "11:53",
    content: "今天的餐盘集齐了绿色、橙色和白色，简单但很有满足感。",
    detail: "青菜、南瓜、豆腐，再加一小碗杂粮饭。记录不是为了完美，是为了更看见自己。",
    tags: ["餐盘颜色", "粗细搭配"],
    likes: 45,
    replies: 9,
  },
  {
    id: "tiny-win",
    authorId: "fixture-user-077",
    topic: "茶友闲聊",
    time: "16:35",
    content: "今天最小的胜利：开会间隙站起来伸了两个懒腰。",
    detail: "以前总觉得必须完成一整套才算运动，现在更愿意承认每一次起身都算数。",
    tags: ["小小胜利", "松一松"],
    likes: 29,
    replies: 17,
  },
  {
    id: "week-streak",
    authorId: "fixture-user-102",
    topic: "今日打卡",
    time: "07:58",
    content: "第七天！没有做惊天动地的事，只是每天都回来照看一下自己。",
    detail: "茶苗从一片叶长到三片叶，我也从“总忘记”变成了“偶尔会想起”。",
    tags: ["连续打卡", "茶苗成长"],
    likes: 88,
    replies: 26,
    badge: "连续 7 天",
  },
  {
    id: "window-breath",
    authorId: "fixture-user-134",
    topic: "松弛一下",
    time: "15:20",
    content: "把窗打开，做了五轮慢呼吸。三分钟后再回来处理那封难写的邮件。",
    detail: "短暂离开屏幕不是偷懒，是给注意力换一口气。",
    tags: ["屏幕休息", "慢呼吸"],
    likes: 38,
    replies: 6,
  },
] as const;

const supplementalPostTemplates = [
  {
    topic: "今日打卡",
    time: "06:48",
    content: "拉开窗帘晒了十分钟晨光，今天比闹钟更早清醒。",
    detail: "没有急着看消息，只听了一会儿楼下的鸟叫，给新一天留了一点缓冲。",
    tags: ["晨光时间", "慢慢醒来"],
    likes: 43,
    replies: 7,
    badge: "清晨茶桌",
  },
  {
    topic: "今日打卡",
    time: "07:12",
    content: "把水杯放到电脑旁边，上午已经记得添第二次水。",
    detail: "看得见就更容易想起来，小小调整比提醒铃声更适合我。",
    tags: ["补水提醒", "桌面习惯"],
    likes: 39,
    replies: 5,
  },
  {
    topic: "认真吃饭",
    time: "07:36",
    content: "早餐给燕麦加了香蕉和一小把坚果，颜色一下丰富起来。",
    detail: "十分钟就能准备好，热乎乎的一碗让早晨没有那么匆忙。",
    tags: ["早餐记录", "粗细搭配"],
    likes: 61,
    replies: 12,
  },
  {
    topic: "一杯好茶",
    time: "08:05",
    content: "今天泡白茶时把水温稍微放凉了一点，入口更柔和。",
    detail: "等水的那一分钟也没浪费，正好整理好桌上的两张便签。",
    tags: ["白茶日记", "一杯慢茶"],
    likes: 47,
    replies: 8,
  },
  {
    topic: "动一动",
    time: "08:42",
    content: "提前一站下车，沿着有树荫的小路走到了公司。",
    detail: "多走的十二分钟不算任务，更像是把通勤变成了一段散步。",
    tags: ["通勤散步", "轻运动"],
    likes: 72,
    replies: 16,
    badge: "今日多走 1200 步",
  },
  {
    topic: "动一动",
    time: "09:18",
    content: "开会前站起来转了转肩膀，僵住的后背终于松了一点。",
    detail: "动作很小，但提醒了我别一坐就是整个上午。",
    tags: ["肩颈放松", "工位运动"],
    likes: 34,
    replies: 6,
  },
  {
    topic: "松弛一下",
    time: "09:56",
    content: "盯屏幕一小时后望了望远处的树，眼睛得到短暂休息。",
    detail: "给自己定了一个温和规则：每完成一件事，就离开屏幕一小会儿。",
    tags: ["远眺片刻", "屏幕休息"],
    likes: 55,
    replies: 10,
  },
  {
    topic: "茶友闲聊",
    time: "10:24",
    content: "把手机翻面放进抽屉，专心完成了拖了两天的小任务。",
    detail: "二十五分钟没有切换窗口，完成后的轻松感比想象中更明显。",
    tags: ["专注片刻", "小小完成"],
    likes: 49,
    replies: 9,
  },
  {
    topic: "松弛一下",
    time: "10:51",
    content: "在窗边做了五次慢呼吸，重新回到手头的事情。",
    detail: "不追求完全清空思绪，只是给情绪留一个转身的空间。",
    tags: ["慢呼吸", "情绪留白"],
    likes: 58,
    replies: 11,
  },
  {
    topic: "认真吃饭",
    time: "11:35",
    content: "午餐先吃了一半蔬菜，再慢慢吃完米饭和豆腐。",
    detail: "没有计算得很精确，只是让餐盘比昨天多了一点绿色。",
    tags: ["午餐记录", "多一点蔬菜"],
    likes: 64,
    replies: 14,
  },
  {
    topic: "一杯好茶",
    time: "12:08",
    content: "午休泡了一杯淡乌龙，香气比浓度更让人放松。",
    detail: "茶叶少放一点，坐在窗边慢慢喝，下午的节奏也跟着轻下来。",
    tags: ["淡茶时间", "午间休息"],
    likes: 51,
    replies: 8,
  },
  {
    topic: "动一动",
    time: "12:46",
    content: "饭后和同事绕楼走了一圈，顺便聊完了周末计划。",
    detail: "没有走很快，十几分钟的风和阳光已经足够让人清醒。",
    tags: ["饭后走走", "结伴散步"],
    likes: 77,
    replies: 19,
    badge: "午间散步局",
  },
  {
    topic: "好好睡觉",
    time: "13:22",
    content: "给今晚的阅读留了二十分钟，准备把手机放到客厅充电。",
    detail: "先安排好睡前做什么，比临睡时提醒自己少刷一会儿更有效。",
    tags: ["睡前阅读", "手机离床"],
    likes: 46,
    replies: 13,
  },
  {
    topic: "认真吃饭",
    time: "13:58",
    content: "做汤时少放了一点盐，用香菇和番茄把味道补回来。",
    detail: "家人都说味道依然很鲜，原来清淡也可以很有层次。",
    tags: ["清淡一餐", "厨房尝试"],
    likes: 42,
    replies: 7,
  },
  {
    topic: "认真吃饭",
    time: "14:26",
    content: "下午加餐选了一个橙子，剥开的香气让工位都明亮了。",
    detail: "慢慢吃完再继续工作，也算是给忙碌按下了短暂停。",
    tags: ["水果时间", "下午加餐"],
    likes: 53,
    replies: 9,
  },
  {
    topic: "动一动",
    time: "14:54",
    content: "接电话时没有坐着，沿着走廊慢慢走了几个来回。",
    detail: "把零碎活动藏进日常里，今天已经多了好几次起身。",
    tags: ["多站一会儿", "零碎运动"],
    likes: 38,
    replies: 6,
  },
  {
    topic: "松弛一下",
    time: "15:19",
    content: "洗了把脸又换了一杯温水，下午的困意散开了一些。",
    detail: "没有硬撑着往前赶，短暂停顿反而让我更快找回状态。",
    tags: ["午后重启", "温水陪伴"],
    likes: 44,
    replies: 8,
  },
  {
    topic: "茶友闲聊",
    time: "15:47",
    content: "周末想去家附近的小山走走，已经把轻便水壶找出来了。",
    detail: "不追求很远的目的地，只想看看最近的树叶变成什么颜色。",
    tags: ["周末计划", "去看自然"],
    likes: 68,
    replies: 21,
  },
  {
    topic: "一杯好茶",
    time: "16:15",
    content: "等茶稍微凉一点再入口，慢下来后反而尝到了更多香气。",
    detail: "今天记住的不是某种标准，只是找到更适合自己的节奏。",
    tags: ["适口温度", "慢慢品尝"],
    likes: 57,
    replies: 10,
  },
  {
    topic: "茶友闲聊",
    time: "16:43",
    content: "收拾了书桌最乱的一个抽屉，意外找回一张旧明信片。",
    detail: "只整理十五分钟，没有把小任务变成一场大扫除。",
    tags: ["整理一角", "旧物惊喜"],
    likes: 41,
    replies: 12,
  },
  {
    topic: "今日打卡",
    time: "17:08",
    content: "下班到家先喝了半杯水，才开始准备晚饭。",
    detail: "把水壶留在玄关旁边，这个顺手的动作已经坚持了一周。",
    tags: ["到家补水", "顺手习惯"],
    likes: 62,
    replies: 15,
    badge: "连续 7 天",
  },
  {
    topic: "动一动",
    time: "17:36",
    content: "做饭等水开的空档拉伸了小腿，厨房也能成为运动角。",
    detail: "时间不用专门腾出来，抓住两三分钟也能活动一下。",
    tags: ["厨房拉伸", "碎片时间"],
    likes: 36,
    replies: 5,
  },
  {
    topic: "认真吃饭",
    time: "18:04",
    content: "晚饭没有点含糖饮料，切了几片柠檬放进凉白开。",
    detail: "清清爽爽的味道很适合今天，也省下了临睡前的甜腻感。",
    tags: ["少点甜", "自制饮品"],
    likes: 74,
    replies: 18,
  },
  {
    topic: "认真吃饭",
    time: "18:32",
    content: "米饭里混了一小把糙米，口感比预想中更有嚼劲。",
    detail: "第一次只加一点点，准备让粗细搭配慢慢成为家里的常态。",
    tags: ["全谷尝试", "主食搭配"],
    likes: 59,
    replies: 13,
  },
  {
    topic: "好好睡觉",
    time: "19:06",
    content: "昨晚睡够后今天精神很好，决定继续守住固定关灯时间。",
    detail: "不把偶尔晚睡当成失败，今晚重新回到熟悉的节奏就好。",
    tags: ["睡眠记录", "固定作息"],
    likes: 83,
    replies: 22,
    badge: "早睡同行",
  },
  {
    topic: "茶友闲聊",
    time: "19:34",
    content: "给阳台的小薄荷换了水，新长出的叶子闻起来很清新。",
    detail: "每天看一眼植物，像在忙碌生活里留了一扇绿色小窗。",
    tags: ["阳台植物", "绿色日常"],
    likes: 66,
    replies: 17,
  },
  {
    topic: "一杯好茶",
    time: "20:02",
    content: "和朋友隔着视频各泡一杯茶，聊了半小时最近的小事。",
    detail: "没有特别的主题，但有人一起喝茶，普通夜晚也变得很温柔。",
    tags: ["云端茶会", "朋友时间"],
    likes: 91,
    replies: 27,
    badge: "今晚茶会",
  },
  {
    topic: "动一动",
    time: "20:28",
    content: "跟着舒缓音乐活动了十分钟，动作慢但身体暖起来了。",
    detail: "不比较幅度，只注意呼吸和身体当下的感受。",
    tags: ["晚间舒展", "轻轻动一动"],
    likes: 48,
    replies: 9,
  },
  {
    topic: "好好睡觉",
    time: "21:03",
    content: "把手机调成灰度模式，睡前刷屏突然没那么有吸引力。",
    detail: "再给自己设一个二十分钟的停止提醒，今晚试着早点放下。",
    tags: ["减少刷屏", "睡前准备"],
    likes: 71,
    replies: 20,
  },
  {
    topic: "松弛一下",
    time: "21:36",
    content: "写下今天值得感谢的三件小事，心里安静了许多。",
    detail: "一杯热茶、一阵晚风、按时完成的工作，平常也有平常的光。",
    tags: ["晚间记录", "小小感谢"],
    likes: 86,
    replies: 24,
    badge: "今日收尾",
  },
] as const;

const supplementalFixturePosts: readonly CommunityPost[] = supplementalPostTemplates.map(
  (template, index) => ({
    ...template,
    id: `community-seed-${String(index + 1).padStart(2, "0")}`,
    authorId: `fixture-user-${String(index + 141).padStart(3, "0")}`,
  }),
);

export const fixturePosts: readonly CommunityPost[] = [
  ...featuredFixturePosts,
  ...supplementalFixturePosts,
];

export const healthKnowledge: readonly HealthKnowledge[] = [
  {
    id: "weekly-movement",
    eyebrow: "本周行动",
    title: "把 150 分钟拆成每天的一小段",
    summary: "成年人每周可累计 150–300 分钟中等强度有氧活动，走路、骑车都可以计入。",
    action: "今天先安排 10 分钟快走",
    metric: "150–300 分钟 / 周",
    source: "世界卫生组织 · 身体活动",
    sourceUrl: "https://www.who.int/news-room/fact-sheets/detail/physical-activity",
    tone: "fern",
  },
  {
    id: "sleep-seven",
    eyebrow: "今晚提醒",
    title: "给睡眠留够至少 7 小时",
    summary: "多数成年人每天建议获得至少 7 小时睡眠，固定上床时间会更容易形成节律。",
    action: "倒推今晚的关灯时间",
    metric: "至少 7 小时",
    source: "美国疾病控制与预防中心 · 成人睡眠",
    sourceUrl: "https://www.cdc.gov/sleep/data-research/facts-stats/adults-sleep-facts-and-stats.html",
    tone: "sky",
  },
  {
    id: "colorful-plate",
    eyebrow: "餐桌灵感",
    title: "每天多一点蔬菜、水果与全谷物",
    summary: "多样、均衡和适量是健康饮食的基础；10 岁以上人群可争取每天摄入至少 400 克果蔬。",
    action: "下一餐先加一份蔬菜",
    metric: "果蔬 ≥ 400 克 / 天",
    source: "世界卫生组织 · 健康饮食",
    sourceUrl: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
    tone: "sun",
  },
  {
    id: "drink-water",
    eyebrow: "小茶灵提醒",
    title: "足量饮水，少喝含糖饮料",
    summary: "把水放在看得见、拿得到的位置，比等到口渴再想起来更容易坚持。",
    action: "现在补一小杯水",
    metric: "少量多次",
    source: "国家卫生健康委 · 健康素养 2024",
    sourceUrl: "https://www.nhc.gov.cn/xcs/c100123/202405/73a4927142f34152abed875634a3c13b.shtml",
    tone: "berry",
  },
  {
    id: "less-salt",
    eyebrow: "厨房小事",
    title: "成人每天食盐尽量少于 5 克",
    summary: "尝试用香草、香料和天然食材的风味替代一部分盐与高钠调味料。",
    action: "今天少加半勺调味料",
    metric: "食盐 < 5 克 / 天",
    source: "世界卫生组织 · 减盐",
    sourceUrl: "https://www.who.int/news-room/fact-sheets/detail/sodium-reduction",
    tone: "berry",
  },
  {
    id: "whole-grain",
    eyebrow: "主食新搭配",
    title: "一天至少一餐试试全谷物",
    summary: "全谷物可以和精制米面搭配；胃肠功能较弱的人更适合循序渐进、粗细搭配。",
    action: "下一餐加一小把燕麦或糙米",
    metric: "至少 1 餐 / 天",
    source: "国家卫生健康委 · 合理膳食 2025",
    sourceUrl: "https://www.nhc.gov.cn/sps/c100088/202505/6b7a718abd4848e8a3e98fc561a8858b.shtml",
    tone: "sun",
  },
] as const;

export const communityTopics = [
  "推荐",
  "今日打卡",
  "一杯好茶",
  "认真吃饭",
  "动一动",
  "好好睡觉",
  "茶友闲聊",
] as const;
