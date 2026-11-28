# 天天商盟 · 官网与会员平台

《天天商盟》品牌站与会员平台，包含**品牌官网 + 会员中心 + 运营后台**，以及课程报名、会员续费、订单与入会审核等业务闭环。

## 目录

```
.
├── index.html …          # 15 个静态视觉原型（原始设计稿，可直接双击预览）
├── assets/               # 原型使用的样式与图片
├── shots/                # 设计稿与实现截图（未纳入版本库）
├── web/                  # ★ Next.js 正式工程（部署用）
│   ├── app/              # 路由：前台 / 会员中心 / 后台 / API
│   ├── components/       # 共享组件与客户端交互组件
│   ├── lib/              # 数据层（SQLite/Postgres 双适配）、鉴权、短信、存储
│   ├── Dockerfile        # 容器镜像
│   ├── docker-compose.yml# 应用 + PostgreSQL 一键部署
│   └── README.md         # 工程文档（路由 / API / 环境变量 / 部署）
└── 天天商盟官网规划方案.md / 天天商盟UI设计说明书.md
```

## 技术栈

- Next.js 14（App Router）+ React 18 + TypeScript
- 数据层：SQLite（默认，零配置）或 Postgres（`DATABASE_URL`）
- 鉴权：scrypt 密码哈希 + httpOnly 会话；支持短信验证码登录
- 存储：本地磁盘或 S3 兼容对象存储（`S3_BUCKET`）

## 快速开始

```bash
cd web
pnpm install
pnpm dev            # http://localhost:3100
```

演示账号：管理员 `13800000000 / admin123`，会员 `13900000000 / member123`。

详细文档见 [web/README.md](web/README.md)。

## 部署

- Docker：`cd web && docker compose up --build -d`
- Vercel：Root Directory 设为 `web`，配置 `DATABASE_URL`（托管 Postgres），详见 [web/DEPLOY-VERCEL.md](web/DEPLOY-VERCEL.md)
