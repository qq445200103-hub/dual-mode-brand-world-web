# 小茶灵 AI 老板工作台

比赛演示 V1：把已经跑通的 AI 文案员工、AI 视觉员工和 AI 客服员工放进同一个老板视角，展示今日任务、产物入口、待确认事项、客服高意向线索与关键数据。

## 青禾茶业示例每日自动内容包 V1

本项目已在现有老板工作台内增加每日内容生产链路，不另建重复服务：

- 北京时间每天 07:00 读取 `config/clients/yishui-sibao.json` 中经过企业资料核实的事实、产品和合规边界；
- 生成 1 条 25—60 秒短视频脚本、1 张 1080×1440 模板海报、朋友圈/抖音/小红书文案各 1 条，以及 1 份工作日报；
- 检查品牌与产品一致性、敏感词、医疗功效、价格和号码、未经核实数字、字数、视频时间线及近 30 天重复度；
- 配置 OpenAI API 时使用结构化生成，质检失败最多重试 3 次；接口不可用时自动使用核实资料模板保底；
- 按 `YYYY-MM-DD` 归档到受保护目录，并进入 `/boss/content-center`；可选通过企业微信、钉钉或通用 Webhook 通知老板。

手动生成或补跑：

```powershell
npm run content:daily -- --date 2026-08-05
npm run content:daily -- --date 2026-08-05 --force
```

生产任务使用 `/var/lib/xiaochaling-boss/daily-content`，服务器密钥和通知地址只保存在权限为 `600` 的 `runtime.env`，不会进入 Git。重复执行同一天任务默认直接返回已完成清单；`--force` 会先把旧目录改名保留，再重新生产。

## 当前数据边界

- 页面服务端会主动检查三名员工对应服务的健康状态。
- 文案、客服与视觉工作台都通过 `GET /api/boss-dashboard/summary` 读取今日最小摘要；请求使用 60 秒有效的服务端 HMAC 签名，不使用管理员 Cookie。
- 视觉工作台返回真实项目/生成任务中的今日成功作品，并提供五分钟有效的同源安全预览；完整提示词、模型信息和上游图片地址不会进入老板工作台。
- 所有上游响应在进入 React 页面前再次规范化、限长、校验为同源入口并脱敏。
- 某个员工尚未提供摘要接口或当天没有产物时，页面明确显示“实时状态”或“演示降级”，不会伪装成真实产物。
- 任一上游不可用时，页面自动使用集中演示数据，并在顶部、卡片和页脚明确标记。

## 本地运行

1. 复制 `.env.example` 为本地 `.env.local`，按需填写接口地址。不要提交 `.env.local`。
2. 启动已有文字、视觉与客服服务。
3. 运行老板工作台：

```bash
npm run dev
```

开发模式访问 `http://localhost:3000/boss`。生产模式固定监听回环地址 `localhost:3004`，公网入口规划为 `https://example.com/boss`；它不会占用或替换现有 `/xiaochaling` 与 3003 服务。

生产就绪检查为 `GET /boss/api/readiness`。只有三项服务地址、文案/视觉 HMAC、三个公开入口、每日内容目录、定时调用密钥与交付中心地址全部配置，并且上游服务与每日内容目录可读写时才返回 HTTP 200。响应只报告配置项名称和状态，不输出地址、密钥或上游错误正文。

## 验证

```bash
npm run typecheck
npm test
npm run build
```

若本机项目目录含未提交的 `.env.local`，使用隔离构建避免读取它：

```powershell
$env:XCL_TEST_VISUAL_SOURCE='C:\path\to\visual-workspace'
npm run test:build:isolated
```

三名员工隔离联调使用专用端口 `35202`（文字/客服）、`35301`（视觉）、`35401`（隔离视觉数据）和 `35107`（老板工作台），不会占用既有的 3000、3001、3002。需明确传入文字与视觉项目目录：

```powershell
$env:XCL_TEST_TEXT_SOURCE='C:\path\to\text-workspace'
$env:XCL_TEST_VISUAL_SOURCE='C:\path\to\visual-workspace'
npm run test:e2e:artifacts:start
# 浏览器验收完成后
npm run test:e2e:artifacts:cleanup
```

联调会复制最小运行文件到系统临时目录，使用 Supabase 兼容的隔离记录验证视觉项目的正式查询路径，并在结束时删除测试记录、日志和临时凭据。它不会读取任何项目的真实 `.env` 或生产客户数据。

## 下一条真实数据链路

V1 不实现复杂多 Agent 编排。文案、客服和视觉三条只读链路均已实现；只有在隔离联调、桌面/手机验收和安全检查全部通过后，才能进入部署准备。生产部署仍需单独配置正式用户范围、服务端 HMAC 密钥与视觉预览源站白名单，并在真实 Supabase 数据上完成部署后验收。

部署门槛、服务器端密钥准备、总备份和三个逐服务回滚入口见 `DEPLOYMENT.md`。正式 Owner UUID 未经用户确认时，部署脚本应保持阻断状态。
