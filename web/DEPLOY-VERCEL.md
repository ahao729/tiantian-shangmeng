# 部署到 Vercel

> 仓库：https://github.com/ahao729/tiantian-shangmeng
> 应用目录：`web/`（Vercel 的 **Root Directory 必须设为 `web`**）

## 1. 导入项目

1. 打开 https://vercel.com/new
2. 选择 **Import Git Repository** → `ahao729/tiantian-shangmeng`
3. **Root Directory** 改为 `web`
4. Framework 自动识别为 **Next.js**（仓库内含 `web/vercel.json`）
5. 先不要点 Deploy，继续配置数据库

## 2. 配置数据库（必须）

Vercel 运行在 Serverless，**必须使用 Postgres**（SQLite 无法持久化）。

方式 A（推荐，全自动）：Vercel 控制台 → **Storage** → **Create** → **Postgres**（Neon，免费额度）→ 关联到本项目。
创建后把连接串添加到项目环境变量：

```
DATABASE_URL=postgres://user:password@host/db?sslmode=require
```

方式 B：使用已有的 Neon / Supabase / RDS，直接添加上面的 `DATABASE_URL`。

> 首次访问任意动态页面时会自动建表并写入种子数据，无需手动迁移。

## 3. 部署

点击 **Deploy**。构建命令与安装命令保持默认即可（`pnpm install` / `pnpm build`）。

部署完成后获得免费域名：`https://<project>.vercel.app`。

## 4. 部署后自检

| 检查项 | 预期 |
|---|---|
| 首页 `/` | 正常渲染 |
| `/login` | 可用演示账号登录（`13800000000 / admin123`） |
| `/admin` | 登录后可访问，看板显示实时统计 |
| `/member` | 会员账号可见订单与课程 |

## 5. 可选：图片上传持久化

Vercel 文件系统只读且临时，**本地存储驱动不可用**。如需上传封面，请配置 S3 兼容存储：

```
S3_BUCKET=your-bucket
S3_ENDPOINT=https://oss-cn-hangzhou.aliyuncs.com   # AWS S3 可省略
S3_REGION=oss-cn-hangzhou
S3_ACCESS_KEY_ID=xxx
S3_SECRET_ACCESS_KEY=xxx
S3_PUBLIC_BASE=https://cdn.example.com             # 可选
S3_FORCE_PATH_STYLE=1                              # MinIO/OSS 需要
```

## 6. 可选：自定义域名

Vercel 项目 → **Settings → Domains** → 添加域名并按提示配置 DNS。当前先用免费 `*.vercel.app` 域名即可。

## 命令行部署（可选）

若本机可访问 `api.vercel.com`：

```bash
cd web
npx vercel link
npx vercel env add DATABASE_URL production
npx vercel deploy --prod
```

## 绑定自定义域名（ttsm.top）

1. 项目 → Settings → Domains → Add Domain，**只填 `ttsm.top`**（勾选 `Redirect apex domains to www` 时会自动补 `www.ttsm.top`，不要两行都手填，否则报 `Domain overlaps`）
2. 到域名服务商添加解析（以 Vercel 页面显示为准）：

| 类型 | 主机记录 | 值 |
|---|---|---|
| A | `@` | `76.76.21.21` |
| CNAME | `www` | `cname.vercel-dns.com` |

3. 等待状态变为 `Valid Configuration`（证书自动签发）
4. 项目 → Settings → Environment Variables 添加 `NEXT_PUBLIC_SITE_URL=https://www.ttsm.top`（Production + Preview），再 Redeploy
