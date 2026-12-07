# 小茶灵项目协作规则

## 唯一项目

- 只在 `./workspace/小茶灵\xiaochaling-main` 开发小茶灵正式版本。
- 禁止复制整个项目创建 `final`、`new`、`新版`、`最终版`、`v2-copy` 等目录。
- 需要试验时使用 Git branch 或可删除的临时 worktree；稳定结果必须回到本仓库提交。

## 修改前必须阅读

依次阅读：

1. `README.md`
2. `PROJECT_STATUS.md`
3. `PRODUCTION_BASELINE.md`
4. `DEPLOY.md`
5. `PROJECT_INVENTORY.md`

## 生产安全

- 不直接修改、覆盖或删除生产服务器正在运行的目录。
- 新版本只能上传到新的时间戳 release 目录；验证后再原子切换软链接或 PM2 cwd。
- 不重启无关 PM2 程序，不覆盖 Nginx 主配置。
- 任何 Nginx 变更先备份、运行 `nginx -t`，通过后才 reload。
- 任何上线必须保留上一个 release 和明确回滚命令。

## Git 规则

- 每个稳定功能单独 commit。
- 上线验证成功后创建 annotated Git Tag。
- 提交前运行 `git status` 和敏感信息扫描。
- 不提交 `.env*`（`.env.example` 除外）、API Key、SSH Key、数据库密码、Cookie、PM2 dump、生产备份、`node_modules`、`.next`、日志或构建压缩包。

## 项目约束

- 主站线上 basePath 为空，正式入口为 `/`；旧 `/xiaochaling` 只重定向到 `/`。
- 主站端口保持 3003，PM2 名保持 `xiaochaling-personal`。
- 老板工作台端口保持 3004，PM2 名保持 `xiaochaling-boss`。
- 茶园独立页面端口保持 3005，PM2 名保持 `xiaochaling-tea-seedling`。
- 演示数据不能伪装成真实接口数据；真实 API 通过服务网关接入。
- 保持移动端优先、桌面端响应式和现有日间/夜间视觉模式。

## 最低验证

主站和受影响的子项目至少运行：

```powershell
npm run typecheck
npm run lint
npm test
npm run build
```

若脚本名称不同，以对应 `package.json` 为准并在提交说明中记录。

# 小茶灵 UI Design Rules

每次涉及小茶灵 UI、网页、组件或首页设计时，优先读取：

`docs/design-skills/elayadesign-landing-page-design.md`

只采用其中关于以下内容的设计规范：

- Typography
- Spacing
- Radius
- Visual hierarchy
- Cards
- Buttons
- Responsive design
- Motion
- Interaction states
- Accessibility
- UI consistency

不要强行套用该 Skill 的完整 Landing Page 页面结构。小茶灵首页的产品逻辑、现有路由、接口、按钮跳转和业务功能优先，用户明确要求优先于 Skill。
