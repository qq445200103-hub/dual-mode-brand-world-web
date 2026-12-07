# Changelog

本项目从 2026-08-11 起使用 Git commit 管理稳定功能，使用 Git Tag 管理正式上线版本。

## Unreleased

- 新增 `/design-test`，作为工作/生活双入口首页的独立设计升级样板，不替换生产首页；
- 保留工作 BOSS 与生活健康打卡的原有跳转，完整沿用原茶园参考图和两张入口卡造型，仅补齐桌面、手机、鼠标跟随柔光、Hover、Pressed、Focus、入场动画和减少动态模式；
- 保存 elayadesign Landing Page Design 原始 Skill，并在 `AGENTS.md` 中限定只采用适用于小茶灵的 UI 设计规范。

## v1.0-production-baseline - 2026-08-11

- 以生产服务器正在运行的主站、老板工作台和茶园页面为唯一事实来源；
- 完成服务器目录、PM2、Node、Next.js、端口和 Nginx 路由核验；
- 创建完整生产备份并生成 SHA-256 校验值；
- 恢复并确认主站生产源码与线上 BUILD_ID 一致；
- 确认老板工作台源码与线上 deployment revision 一致；
- 确认茶园本地部署包与线上 BUILD_ID 一致；
- 建立唯一正式项目目录和 Git 基线；
- 新增 README、项目状态、变更记录、安全部署、生产证据、项目盘点和敏感文件保护规则；
- 声明主站与 `apps/boss` 的 TypeScript/ESLint 子项目边界，并完成各自独立验证；
- 将其他历史项目只移动归档，不删除。

## 版本命名示例

- `v1.1-homepage`
- `v1.2-farm`
- `v1.3-video-agent`
