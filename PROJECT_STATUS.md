# 小茶灵项目状态

更新日期：2026-08-11

## 当前正式版本

- Git Tag：`v1.0-production-baseline`
- 基线提交说明：`production-baseline-2026-08-11`
- 基线性质：以生产服务器正在运行的 3 个小茶灵组件为准，经 BUILD_ID、文件 SHA-256 和 Git revision 交叉核验

## 当前生产服务器

- 主机名：`VM-0-12-ubuntu`
- 地址：`YOUR_SERVER_IP`
- 系统用户：`ubuntu`
- 域名：`https://example.com`
- Node.js：`v22.22.3`（系统运行时）
- npm：`10.9.8`
- PM2：`7.0.1`

## 当前部署路径与启动方式

| 组件 | 线上路径 | PM2 程序名 | 实际启动方式 | 端口 | 公网入口 |
|---|---|---|---|---:|---|
| 小茶灵个人端主站 | `/home/ubuntu/apps/xiaochaling/current` → `/home/ubuntu/apps/xiaochaling/releases/20260805164150` | `xiaochaling-personal` | `node server.js`，PM2 cwd 指向 `current` | 3003 | `/`，旧 `/xiaochaling` 308 跳转到 `/` |
| AI 老板工作台 | `/opt/xiaochaling-boss` | `xiaochaling-boss` | `npm start` → `next start -H 127.0.0.1 -p 3004` | 3004 | `/boss` |
| 茶园独立页面 | `/home/ubuntu/apps/xiaochaling/releases/20260808141559` | `xiaochaling-tea-seedling` | `node server.js` | 3005 | `/tea-seedling` |

Nginx 主站配置为 `/etc/nginx/sites-available/demoai.conf`，相关片段位于 `/etc/nginx/snippets/xiaochaling-personal.conf`、`xiaochaling-boss.conf` 和 `tea-seedling-farm.conf`。

## 前端 / 后端结构

- 根项目是 Next.js 15 + React 19 + TypeScript 的个人端前端，当前主要使用本地演示数据、`localStorage` 和服务网关适配器。
- `apps/boss` 是独立 Next.js 服务，包含页面、API route、上游服务只读摘要、每日内容包、社交茶馆和就绪检查。
- 文字/客服、视觉等上游服务分别由服务器其他进程提供，不属于本次 `xiaochaling-main` 源码基线。
- 当前没有在本仓库内发现业务数据库迁移或完整账号系统；真实数据库、鉴权和多设备同步仍是后续工作。

## 当前主要功能

- 工作 / 生活双入口首页；
- 健康任务、打卡和数字茶苗互动；
- 茶知识、社区茶馆、个人中心；
- 工作世界到文字、画布、老板工作台和品牌服务的入口；
- AI 老板工作台、三类员工摘要、内容中心和社交茶馆；
- 独立成长茶园页面；
- 手机端优先并适配桌面端。

## 最近修改与证据

- 2026-08-11：新增独立 `/design-test` 双入口首页样板，严格保留工作 BOSS 与生活健康打卡的既有目标；根据视觉复核改为完整沿用原茶园参考图、AI 工作卡和真实茶苗卡造型，只增强鼠标跟随柔光、边缘响应、Pressed、Focus 与手机首屏结构。原首页 `/` 未覆盖；同步归档 elayadesign Landing Page Design Skill 并写入项目 UI 规则。
- 2026-08-05：主站 release `20260805164150` 上线，BUILD_ID 为 `IS8Ix3GIExvMJcc5rwYKC`。
- 2026-08-05：老板工作台部署 revision `92840e089e5ec022a5b64bda7ed29bb83eff99a3`。
- 2026-08-08：茶园独立 release `20260808141559` 上线，BUILD_ID 为 `ZcylWdYFViIwgRMpiun2i`。
- 2026-08-11：建立完整生产快照、本地唯一基线、Git 治理和历史项目归档。

主站 release 中有少量 `.next` 运行时缓存文件在 2026-08-11 发生更新时间变化；它们已包含在完整备份中，但不会提交到 Git。

## 当前风险

1. 茶园独立页面的精确运行产物已完整备份，但对应源码目录在上线后继续被修改；不得将后续源码未经审查直接上线。
2. 生产敏感变量存在于服务器 `/opt/xiaochaling-boss/.env.production` 和 PM2 dump；它们只在加密/受控备份中保留，不进入 Git。
3. 老板工作台当前仍直接位于 `/opt/xiaochaling-boss`，尚未采用 release + current 软链接结构；下一次部署应先建立可回滚的新 release，不要原地覆盖。
4. 旧项目中仍有农场、视频炼金、路演和旧工作台代码，可能有价值，但都不是当前生产基准。

## 2026-08-11 本地验证

- 主站 `npm run typecheck`：通过；
- 主站 `npm run lint`：通过，0 error；
- 主站 `npm test`：11/11 通过；
- 主站 `npm run build`：通过，Next.js 15.5.20，16 个静态页面，basePath 为空；
- 老板工作台 `npm run typecheck`：通过；
- 老板工作台 `npm run lint`：通过，0 error、3 条既有 warning；
- 老板工作台 `npm test`：23/23 通过；
- 老板工作台 `npm run build`：通过，Next.js 15.2.4，basePath `/boss`。

## 下一步计划

1. 给 Git 仓库配置私有远端和受控备份；确认远端前再次扫描密钥。
2. 在新仓库内重建或恢复茶园 TS/TSX 源码，并以生产页面为视觉/交互验收基准。
3. 为主站、老板工作台和茶园建立统一的预发布端口与自动健康检查。
4. 将老板工作台迁移为 release + current 软链接部署方式。
5. 明确真实账号、鉴权、数据库和多设备同步方案。
6. 按 `DEPLOY.md` 完成第一次由 Git tag 驱动的正式上线。
