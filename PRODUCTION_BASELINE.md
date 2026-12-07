# 生产基准证据

核验日期：2026-08-11（Asia/Shanghai）

## 完整服务器快照

- 本机归档：`./workspace/小茶灵\_server-backup\2026-08-11-production\production-server-complete.tar.gz`
- 大小：289,046,635 字节（275.66 MiB）
- 条目数：34,461
- SHA-256：`7E895C82B6C77FC5DEA17266AC072DEC5711C5C778962D2C2827ECE764E061A3`
- 条目清单：同目录 `archive-contents.txt`

归档包含当前主站 release、当前茶园 release、完整老板工作台、`current` 软链接、PM2 dump、systemd PM2 服务和相关 Nginx 配置。归档可能包含生产环境变量，仅允许受控保存，禁止解压到 Git 仓库或上传公共位置。

第一次尝试因工具 20 分钟上限中断，408.81 MiB 的不完整流已保留在 `_server-backup\_incomplete-transfer-attempts`，明确标记为 `.partial.tar.gz`，不能用于恢复。

## 主站证据

- 线上 release：`/home/ubuntu/apps/xiaochaling/releases/20260805164150`
- PM2：`xiaochaling-personal`
- BUILD_ID：`IS8Ix3GIExvMJcc5rwYKC`
- `server.js` SHA-256：`350333D7FEED3AF644F6370DD97E649D7F64CB9EC7DCEFFA5B4323B0BAE123A7`
- 本地主站部署包与线上 BUILD_ID、`server.js` SHA-256、`package.json` 全部一致。
- 本仓库根源码来自生成该 BUILD_ID 的本地构建工作树；该工作树当时有 20 项未提交修改，因此本次将其作为新的正式首次提交，而不沿用混乱的旧 Git 历史。

## 老板工作台证据

- 线上路径：`/opt/xiaochaling-boss`
- PM2：`xiaochaling-boss`
- deployment revision：`92840e089e5ec022a5b64bda7ed29bb83eff99a3`
- 本地同 revision 工作区干净。
- 128 个本地 Git 跟踪文件中，122 个与服务器逐文件 SHA-256 完全一致；服务器缺少的 6 个仅为本地基线图片、ESLint 文件、部署文档和辅助脚本，没有源码差异。
- 本仓库 `apps/boss` 直接来自服务器快照的生产源码，排除了 `.env.production`、构建产物和依赖。

## 茶园证据

- 线上 release：`/home/ubuntu/apps/xiaochaling/releases/20260808141559`
- PM2：`xiaochaling-tea-seedling`
- BUILD_ID：`ZcylWdYFViIwgRMpiun2i`
- 同编号本地部署包：
  - `standalone.tgz` SHA-256 `F5BB92B60A49CD621B0E58EFE8A688137BD878E591F1AF3DAF554C60151B8FC4`
  - `static.tgz` SHA-256 `B6899B07D8ABDA6A41AC3D504BD466F06D7DCA900C0E0DD5761D66501FD7C847`
  - `public.tgz` SHA-256 `16DE71C8A8A7447DCC505CA9A0A810050BDB5C3FFE21BDDA708257B057992F1C`
- 3 个包保存在 `_server-backup\2026-08-11-production\matching-local-deploy-packages`。

茶园部署后的本地源码在 2026-08-08 14:41 以后继续发生修改，并在 8 月 9/10 日加入更多未上线功能。为保证生产基准纯净，这些后续源码只归档在 `_old-projects`，不进入本次 baseline commit。
