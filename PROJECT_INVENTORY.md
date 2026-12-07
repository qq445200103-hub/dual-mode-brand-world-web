# 小茶灵本机项目盘点

盘点日期：2026-08-11

## 口径与结论

- 扫描范围：本机 `C:` 与 `E:`，排除系统目录、`node_modules`、`.next` 和本次新建的统一目录。
- 初筛 package 文件：179 个。
- 内容或名称疑似相关目录：27 个。
- 排除只引用“小茶灵”图片/文字的演示文稿临时构建、画布和通用洢水入口后，确认历史项目 package 根目录：19 个。
- 已移动到 `_old-projects`：15 个 package 根目录（由 14 次根目录移动完成，其中 1 个根目录含嵌套子项目）。
- 因目录用途不确定而原位保留：4 个。
- 没有删除任何历史项目。

“最后修改时间”优先采用排除 `node_modules`、`.next` 和构建输出后的项目文件最新时间。“Git 状态”记录整理前状态。

## 清单

| # | 原始完整路径 | 项目 / package.json | 最后修改 | Git 状态 | 是否可能旧版 | 与线上版本的关系 | 独有或有价值功能 | 整理结果 |
|---:|---|---|---|---|---|---|---|---|
| 1 | `/path/to/workspace\Documents\个人主页` | `boss-ai-workbench@1.0.0`；scripts：start/check/security-check/test | 2026-07-21 19:31:33 | 干净；`codex/011-boss-deployment-prep`；`7f3e238e1f80` | 是，旧 Node 工作台 | 不是当前 `/boss` 的 Next.js 生产项目；可能与服务器 `/old/` 旧入口有关 | 旧老板工作台、服务聚合、安全检查 | **原位保留**：同目录含洢水入口等其他服务，不能贸然移动 |
| 2 | `/path/to/workspace\Documents\个人主页\电脑网页版\老板极简网页版` | `desktop-boss-ai-workbench@1.0.0`；scripts：start/check | 2026-06-09 18:30:44 | 隶属上级 Git，干净；`7f3e238e1f80` | 是 | 旧桌面网页，不是当前生产 `/boss` | 极简桌面版老板界面 | 随上级目录原位保留 |
| 3 | `/path/to/workspace\Documents\Codex\2026-07-13\admin-bc9k46gky4gls7xypvpwxvn-2026-07-13-10\work\text-inspect` | `boss-ai-workbench@1.0.0`；scripts：start/check/security-check/test | 2026-07-13 11:50:23 | 干净；detached；`ec905a70a140` | 是 | #1 的早期检查快照 | 旧安全检查和工作台实现 | 已移至 `_old-projects\C\Users\demo-user\Documents\Codex\2026-07-13\...\work\text-inspect` |
| 4 | `/path/to/workspace\Documents\Codex\2026-07-13\admin-bc9k46gky4gls7xypvpwxvn-2026-07-13-10\work\text-inspect\电脑网页版\老板极简网页版` | `desktop-boss-ai-workbench@1.0.0`；scripts：start/check | 2026-07-13 11:50:23 | 隶属 #3 Git，干净；`ec905a70a140` | 是 | #2 的快照 | 旧极简桌面版 | 随 #3 一并归档 |
| 5 | `/path/to/workspace\WorkBuddy\2026-07-28-12-47-31` | `xiaochaling@0.1.0`；Vite；scripts：dev/build/preview | 2026-07-28 12:56:26 | 无 Git | 是 | 与线上 Next.js BUILD_ID 无对应 | 轻量 Vite 原型，适合找早期视觉思路 | 已移至 `_old-projects\C\Users\demo-user\WorkBuddy\2026-07-28-12-47-31` |
| 6 | `/path/to/workspace\Documents\Codex\2026-07-16\ai-ai-ai-ai-demo-erp` | `xiaochaling-ai-workbench@1.0.0`；Next 15.2.4；scripts 含 dev/build/start/typecheck/test/e2e/content:daily | 2026-08-05 14:57:57 | **干净**；`codex/013-animated-morning-brief`；`92840e089e5e` | 否，是生产源码证据 | revision 与线上 `/opt/xiaochaling-boss/.deployment-revision` 完全一致 | 内容中心、社交茶馆、茶园成长、三类员工摘要、定时内容 API | 生产源码已进入 `xiaochaling-main\apps\boss`；原目录已移入 `_old-projects` |
| 7 | `/path/to/workspace\Documents\Codex\2026-07-16\ai-ai-ai-ai-demo-erp-deploy-014` | `xiaochaling-ai-workbench@1.0.0`；Next 15.2.4 | 2026-07-29 19:17:19 | 干净；`codex/018-desktop-mobile-return`；`fb650b929481` | 是 | BUILD_ID 与当前线上后台不同 | `/desktop` 页面、手机/桌面返回逻辑 | 已移至 `_old-projects\C\Users\demo-user\Documents\Codex\2026-07-16\ai-ai-ai-ai-demo-erp-deploy-014` |
| 8 | `/path/to/workspace\Documents\Codex\2026-07-22\referenced-chatgpt-conversation-this-is-untrusted-4\work\codex-safe-backup-repo\projects\2026-07-16\ai-ai-ai-ai-demo-erp` | `xiaochaling-ai-workbench@1.0.0`；早期 Next 工作台 | 2026-07-22 13:32:15 | 上级备份仓库 `main@15eff5555283`；仓库整体有 516 项未提交 | 是 | 早期安全备份，仅含较早 readiness 等能力 | 可作为早期代码取证和 Git 历史参考 | **原位保留**：不拆散完整 `codex-safe-backup-repo` 结构 |
| 9 | `/path/to/workspace\Documents\Codex\2026-07-28\referenced-chatgpt-conversation-this-is-untrusted-2\work\isolated-final-build` | `xiaochaling-ai-workbench@1.0.0`；BUILD_ID `IwlU7PhDvvS77y4pQNJSZ` | 2026-07-28 12:05:14 | 无 Git | 是 | 与当前线上后台 BUILD_ID 不同 | 茶园成长页面的“最终”隔离视觉实验 | 已移至 `_old-projects\C\Users\demo-user\Documents\Codex\2026-07-28\...\work\isolated-final-build` |
| 10 | `/path/to/workspace\Documents\Codex\2026-07-28\referenced-chatgpt-conversation-this-is-untrusted-2\work\isolated-reference-build` | `xiaochaling-ai-workbench@1.0.0`；BUILD_ID `N2K-rNB4pUkh0V5xoJHNd` | 2026-07-28 12:59:47 | 无 Git | 是 | 与当前线上后台 BUILD_ID 不同 | 茶园成长参考视觉，可用于旧版对照 | 已移至 `_old-projects\C\Users\demo-user\Documents\Codex\2026-07-28\...\work\isolated-reference-build` |
| 11 | `/path/to/workspace\Documents\Codex\2026-07-28\referenced-chatgpt-conversation-this-is-untrusted-6\work\boss-production-snapshot-20260728` | `xiaochaling-ai-workbench@1.0.0`；BUILD_ID `_FHBMtxbGpepQRH6cOmEP` | 2026-07-28 18:33:24 | 干净；`deploy/boss-pages-20260728`；`ca9cf51db338` | 是，旧生产快照 | 早于当前 revision `92840e0` | 旧社交茶馆、茶园成长、readiness，可做回归参考 | 已移至 `_old-projects\C\Users\demo-user\Documents\Codex\2026-07-28\...\work\boss-production-snapshot-20260728` |
| 12 | `/path/to/workspace\Documents\小茶灵个人端` | `xiaochaling-daily-companion@0.1.0`；Next `^15.1.0`；scripts：dev/build/start/typecheck/lint | 2026-08-10 16:06:42 | **无 Git**；BUILD_ID `ib2vTa4D29a537JzPDOSz` | 不是旧时间版本，但**不是当前生产基准** | 8 月 8 日上线后继续修改，BUILD_ID 与线上主站/茶园均不同 | **高价值**：成长农场、挖掘机铲除、农场规则层、健康任务、`/video-alchemy` 视频炼金 | 已移至 `_old-projects\C\Users\demo-user\Documents\小茶灵个人端`；禁止直接部署，后续按功能审查移植 |
| 13 | `/path/to/workspace\Documents\Codex\2026-07-22\referenced-chatgpt-conversation-this-is-untrusted-4\work\xiaochaling-safe-snapshot\projects` | `xiaochaling-daily-companion@0.1.0`；早期 Next 个人端 | 2026-07-22 13:29:29 | 无 Git | 是 | 早于当前线上主站 | 早期白天健康、茶园、知识、夜间茶馆、个人中心结构 | 已移至 `_old-projects\C\Users\demo-user\Documents\Codex\2026-07-22\...\work\xiaochaling-safe-snapshot\projects` |
| 14 | `/path/to/workspace\Documents\Codex\2026-07-28\referenced-chatgpt-conversation-this-is-untrusted-6\outputs\xiaochaling-home` | `xiaochaling-daily-companion@0.1.0`；Next `^15.1.0`；scripts 含 test | 2026-08-05 16:39:57 | `feature/xiaochaling-unified-app@a47048b16ac8`；20 项未提交 | **否，是主站生产源码证据** | BUILD_ID 与线上主站 `IS8Ix3GIExvMJcc5rwYKC` 完全一致 | 工作/生活双入口、互动茶苗、统一导航、生活/工作世界 | 工作树已形成新 Git baseline；原目录已移入 `_old-projects` |
| 15 | `/path/to/workspace\Documents\Codex\2026-07-28\referenced-chatgpt-conversation-this-is-untrusted-6\work\xiaochaling-1532-preview` | `xiaochaling-daily-companion@0.1.0`；Next `^15.1.0` | 2026-07-29 19:52:40 | `deploy/demoai-root-1532@0a906e2654e2`；1 项未提交 | 是 | 早期根路径预览，不是当前 release | 早期统一个人端和根路径部署尝试 | 已移至 `_old-projects\C\Users\demo-user\Documents\Codex\2026-07-28\...\work\xiaochaling-1532-preview` |
| 16 | `/path/to/workspace\Documents\Codex\2026-07-29\referenced-chatgpt-conversation-this-is-untrusted-2\work\standalone-preview-20260811` | `xiaochaling-daily-companion@0.1.0`；BUILD_ID `ib2vTa4D29a537JzPDOSz` | 2026-08-11 14:53:08 | 无 Git | 不是旧时间版本，但不是生产 | 对应 #12 的后续 standalone 预览；不等于线上 BUILD_ID | 可运行的后续农场/视频功能预览 | 已移至 `_old-projects\C\Users\demo-user\Documents\Codex\2026-07-29\...\work\standalone-preview-20260811` |
| 17 | `/path/to/workspace\Documents\Codex\2026-08-05\referenced-chatgpt-conversation-this-is-an-2\work\deploy-20260805164150` | `xiaochaling-daily-companion@0.1.0`；BUILD_ID `IS8Ix3GIExvMJcc5rwYKC` | 2026-08-05 16:41:06 | 无 Git；standalone 运行包 | **否，是主站生产运行包** | release id、BUILD_ID、`server.js` SHA、package 均与线上一致 | 可用于离线恢复主站运行时 | 已纳入生产证据和完整服务器备份；原目录移入 `_old-projects` |
| 18 | `/path/to/workspace\Documents\Codex\2026-07-22\referenced-chatgpt-conversation-this-is-untrusted-2` | `xiaochaling-roadshow@1.0.0`；Vite；scripts：dev/build/typecheck/preview/audio/export:video | 2026-07-22 11:37:02 | 无 Git | 是，且不是网站运行项目 | 与线上 PM2/Next.js 无直接关系 | **高价值但独立**：路演页面、本地音频、视频导出 | 已移至 `_old-projects\C\Users\demo-user\Documents\Codex\2026-07-22\referenced-chatgpt-conversation-this-is-untrusted-2` |
| 19 | `/path/to/workspace\Documents\Codex\2026-07-22\referenced-chatgpt-conversation-this-is-untrusted-4\work\codex-safe-backup-repo\projects\2026-07-22\referenced-chatgpt-conversation-this-is-untrusted-2` | `xiaochaling-roadshow@1.0.0`；Vite/音频/视频导出 | 2026-07-22 13:32:15 | 上级备份仓库 `main@15eff5555283`；仓库整体有 516 项未提交 | 是 | #18 的安全备份副本 | 路演与视频导出取证副本 | **原位保留**：不拆散完整安全备份仓库 |

## 未计入 19 个项目的相关目录

- `/path/to/workspace\Documents\个人主页\洢水总入口主页`：通用洢水入口，链接到小茶灵但不是小茶灵项目本体。
- `/path/to/workspace\Documents\画布`：独立画布项目，只包含小茶灵入口或素材引用。
- 多个 `.codex-ppt-redesign`、PPT `tmp` 和宣传册目录：是演示文稿构建或素材输出，不是可部署项目。
- `./workspace/小茶灵资料` 与 `./workspace/小茶灵PPT素材`：是素材目录，已分别移动到 `_assets\小茶灵资料` 和 `_assets\小茶灵PPT素材`。

## 建议优先保留/审查的价值代码

1. `_old-projects\...\小茶灵个人端`：成长农场、健康行为资源、挖掘机铲除、视频炼金；价值最高，但必须逐功能移植并重新测试，不能整包上线。
2. `_old-projects\...\boss-production-snapshot-20260728`：旧茶园成长和社交茶馆，可用于回归对照。
3. `_old-projects\...\referenced-chatgpt-conversation-this-is-untrusted-2`：路演、音频与视频导出能力，适合未来宣传/视频 Agent。
4. `codex-safe-backup-repo`：旧 Git 取证与回滚参考，保持原结构不动。
