# 字节之外 · Code Notes

用 Next.js、React、TypeScript 和 PostgreSQL 搭建的中文个人博客。前台以阅读为主，后台使用 Ant Design 和 Tiptap。站名、作者和链接可以在 [site.ts](./src/lib/site.ts) 调整。

## 目前能做什么

- 读者可以浏览文章、按分类或关键词查找内容、切换明暗主题、查看归档和订阅 RSS。
- 站长可以登录自研的 `/admin`，新建文章、自动保存草稿、预览、发布更新和撤稿。公开页只读发布快照。
- 目前提供三张内置封面。自定义图片上传、评论、留言、统计、瞬间、相册和项目页见[开发计划](docs/roadmap.md)。

## 本地启动

使用 Node.js 24、仓库指定版本的 pnpm 和 PostgreSQL 17。以下示例使用 PowerShell。在新克隆的目录中执行，已有本地配置时保留原来的 `.env`。

~~~powershell
pnpm install --frozen-lockfile
Copy-Item .env.example .env
docker compose up -d db
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
~~~

将最后一条命令的随机输出填入 `.env` 的 `BETTER_AUTH_SECRET`，填写站长邮箱 `ADMIN_EMAIL`。已有 PostgreSQL 时可跳过 Docker 并指定独立数据库的 `DATABASE_URL`。启动地址要与 `BETTER_AUTH_URL` 的协议、主机和端口完全一致。数据库就绪后执行以下命令。

~~~powershell
pnpm db:generate
pnpm db:migrate
pnpm db:seed
$env:ADMIN_PASSWORD = Read-Host "设置站长密码（14 至 100 位）" -MaskInput
pnpm admin:set
Remove-Item Env:ADMIN_PASSWORD
pnpm dev
~~~

`db:seed` 是可选操作，会写入四篇公开的虚构样例，重复执行跳过已有 slug。正式站点请使用空库，避免把测试文章当作真实经历发布。

默认打开 [首页](http://localhost:3000) 或 [站长后台](http://localhost:3000/admin)。如需自定义端口，同步调整 `BETTER_AUTH_URL` 并执行 `pnpm dev -p 端口号`。重置密码也用 `admin:set`，它会注销该账户的已有会话。密码只在初始化命令的进程环境中使用，不要写入代码或提交到 Git。

## 验证

~~~powershell
pnpm lint
pnpm typecheck
pnpm test
pnpm build
~~~

端到端测试会创建和撤下测试文章。请仅在使用独立测试库、执行过示例导入的本地实例上运行。安装 Playwright Chromium 或设置 `$env:CHROME_CHANNEL = "chrome"` 复用本机 Chrome。在服务器运行期间另开终端，填写测试站长密码。

~~~powershell
pnpm exec playwright install chromium
$env:ADMIN_PASSWORD = Read-Host "测试站长密码" -MaskInput
pnpm test:e2e
Remove-Item Env:ADMIN_PASSWORD
~~~

生产环境的迁移、域名、备份和媒体存储仍需要独立配置。详见[技术方案](docs/architecture.md)。
