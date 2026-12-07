# 天天商盟 · Next.js 工程

**线上**：https://www.ttsm.top（Vercel，apex 308 跳转）· 数据库：Neon Postgres（Singapore）

静态原型（15 个 HTML 页面）重构为：**共享组件 + App Router 路由 + 自建后端（SQLite / Postgres 双适配 + 会话鉴权 + CRUD）**，视觉复用原 `site.css`。

## 技术栈

- Next.js 14（App Router）+ React 18 + TypeScript
- 样式：纯 CSS 设计系统（`app/globals.css`）
- 数据层：**双适配器**
  - 未配置 `DATABASE_URL` → 本地 SQLite（Node 内置 `node:sqlite`，零依赖、零配置）
  - 配置 `DATABASE_URL` → Postgres（`pg` 驱动，适合生产）
- 鉴权：scrypt 密码哈希 + httpOnly 会话 Cookie（`sessions` 表）
- 权限：`admin` / `member`，后台路由与写接口服务端校验

## 本地运行

```bash
cd web
pnpm install
pnpm dev                    # 开发，http://localhost:3100（SQLite）
```

启用 Postgres（本机已有实例时）：

```bash
DATABASE_URL=postgres://tiantian@127.0.0.1:5433/tiantian pnpm dev
```

首次请求会自动建表 + 写入种子数据（SQLite 写 `web/data/app.db`，Postgres 写入目标库）。

**重置数据**：SQLite 删除 `web/data/`；Postgres 执行 `DROP SCHEMA public CASCADE; CREATE SCHEMA public;`，再重启服务。

## 演示账号

| 角色 | 手机号 | 密码 | 登录后 |
|---|---|---|---|
| 管理员 | `13800000000` | `admin123` | `/admin` |
| 会员 | `13900000000` | `member123` | `/member` |

未登录访问 `/admin`、`/member` 会重定向到 `/login?next=...`。

## 部署

### 方式一：Docker Compose（应用 + Postgres）

```bash
cd web
docker compose up --build -d
# 打开 http://localhost:3100
```

- `db`：postgres:16-alpine，数据卷 `pgdata`
- `web`：Next.js 生产镜像，通过 `DATABASE_URL=postgres://tiantian:tiantian@db:5432/tiantian` 连接
- 首次启动自动建表与种子

停止：`docker compose down`；连数据一起清空：`docker compose down -v`

### 方式二：Vercel + 托管 Postgres（Neon / Supabase / RDS）

1. 在 Vercel 导入 `web/` 目录
2. 配置环境变量 `DATABASE_URL`（托管数据库连接串，注意开启 SSL：`?sslmode=require`）
3. 构建命令 `pnpm build`，启动命令 `pnpm start`
4. 首次访问任一动态页面即自动建表与种子

> SQLite 模式不适合 Serverless（文件系统只读/临时），生产请使用 `DATABASE_URL`。

### 方式三：自有服务器

```bash
pnpm install && pnpm build
DATABASE_URL=... NODE_ENV=production pnpm start
```

配合 Nginx / Caddy 反向代理 3100 端口即可。

## 目录结构

```
web/
├── app/                     # 路由（前台 9 + 会员中心 + 后台 5）
│   ├── api/                 # 13 个 API 路由
│   └── admin/               # 后台（layout 内做鉴权）
├── components/              # 共享与客户端组件
├── lib/
│   ├── db.ts                # 数据层入口（按 DATABASE_URL 选适配器）
│   ├── adapters/sqlite.ts   # SQLite 实现
│   ├── adapters/pg.ts       # Postgres 实现（含建表/种子）
│   ├── adapters/seed.ts     # 共享种子数据
│   ├── adapters/types.ts    # 行类型与 Repo 接口
│   ├── auth.ts              # 会话/角色
│   ├── sms.ts               # 短信验证码（哈希/限流/发送抽象）
│   ├── storage.ts           # 对象存储（local / S3）
│   ├── password.ts          # scrypt
│   └── data.ts              # 静态内容（首页/课程详情等）
├── Dockerfile
├── docker-compose.yml
└── .env.example
```

## API（13 个）

| 方法 | 路径 | 权限 |
|---|---|---|
| POST | `/api/auth/login` · `/api/auth/register` · `/api/auth/logout` | 公开/登录 |
| GET | `/api/auth/me` | 公开 |
| GET | `/api/members?industry=&q=` | 公开 |
| POST/PATCH/DELETE | `/api/members` · `/api/members/[id]` | admin |
| GET | `/api/applications?status=` | 内部 |
| PATCH | `/api/applications/[id]` | admin |
| GET | `/api/courses?category=` · `/api/news?category=&q=` | 公开 |
| PATCH | `/api/courses/[id]` · `/api/articles/[id]` | admin |
| POST | `/api/leads` | 公开 |
| POST | `/api/auth/sms/send` · `/api/auth/sms/login` | 公开 |
| POST | `/api/upload` | admin |
| GET | `/api/uploads/[...key]` | 公开（本地或 S3 代理） |
| GET | `/api/health` | 公开（数据库类型与数据量自检） |
| GET/POST | `/api/events` | 公开 / admin |
| PATCH/DELETE | `/api/events/[id]` | admin |
| GET | `/api/leads` | admin |
| PATCH | `/api/leads/[id]`（`status` / `note`） | admin |
| GET/PATCH | `/api/settings` | admin |
| POST | `/api/auth/password` | 登录（修改自己密码） |
| PATCH | `/api/members/me` | 登录（修改自己的联系人/企业名称） |
| GET/POST | `/api/orders` · `/api/orders?all=1`（管理员查全部） | 登录 |
| GET/PATCH | `/api/orders/[id]`（`action`: `pay` / `cancel` / `refund`） | 本人 / admin |

## 短信验证码登录

- 表 `sms_codes`：存 **HMAC-SHA256 哈希**（不存明文），5 分钟有效、一次性使用、最多 5 次尝试
- 限流：同一手机号 **60 秒内只能发一次**、每小时最多 5 条
- 未注册手机号验证通过后**自动创建会员账号**
- 短信服务抽象在 `lib/sms.ts`：默认 `mock`（日志打印验证码；开发模式接口返回 `devCode` 便于测试），接入阿里云/腾讯云只需实现 `sendSmsCode`
- 关闭开发模式：`SMS_DEV_MODE=0`

## 封面图上传 / 对象存储

- `lib/storage.ts` 提供存储抽象，两种驱动：
  - `local`（默认）：写入 `data/uploads/<年-月>/<uuid>.<ext>`，通过 `/api/uploads/*` 输出
  - `s3`：配置桶名即启用，兼容 AWS S3 / MinIO / 阿里云 OSS（S3 协议）
    - 变量名同时支持 `S3_BUCKET` 与 Vercel「Amazon S3」集成的 `AWS_BUCKET_NAME` / `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` / `AWS_REGION`
    - 默认通过 `/api/uploads/*` **应用内代理**读取对象，因此**桶可以是私有的**；配置 `S3_PUBLIC_BASE`（CDN）则直接返回 CDN 地址
- 校验：仅 JPG/PNG/WebP、≤ 2MB；仅管理员可上传
- 后台「课程管理」「资讯管理」表格内即可上传封面，上传后自动 PATCH 到对应记录
- 封面会渲染在课程卡片、课程详情页 Banner、资讯置顶卡与资讯详情页
- 本地可起一个 S3 兼容服务验证：`node tools/s3-server.mjs`（依赖 devDependency `s3rver`），然后用 `S3_BUCKET=tiantian S3_ENDPOINT=http://127.0.0.1:9000 S3_ACCESS_KEY_ID=S3RVER S3_SECRET_ACCESS_KEY=S3RVER` 启动应用

## 业务闭环：报名 / 续费 / 订单

### 流程

```
课程详情「立即报名」──┐
会员中心「续费 / 升级」┴─→ 创建订单（待支付）→ 订单支付页 →「模拟支付」
                                                   │
                    ┌──────────────────────────────┴──────────────┐
                    │ 课程订单：写 enrollments + 课程报名数 +1        │
                    │ 会员订单：升级等级 + 有效期顺延 12 个月          │
                    └─────────────────────────────────────────────┘
```

### 订单状态机

| 当前 | 动作 | 结果 | 权限 |
|---|---|---|---|
| 待支付 | `pay` | 已支付（触发报名 / 续期） | 本人 / admin |
| 待支付 | `cancel` | 已取消 | 本人 / admin |
| 已支付 | `refund` | 已退款 | 仅 admin |

非法流转会被拒绝（例如重复支付返回「订单状态不可支付」）。

### 套餐

`lib/plans.ts`：普通会员 ¥1,980、理事单位 ¥6,800、副会长单位 ¥19,800（均 12 个月）。

### 相关页面

- `/checkout/[id]`：订单支付页（需登录，仅本人或管理员可看）
- `/member`：概览 / 我的课程（真实报名）/ 我的订单（真实订单）/ 会员续费
- `/admin/orders`：订单管理（筛选、已支付合计、退款）

## 已验证

**SQLite 模式**

| 场景 | 结果 |
|---|---|
| 错误密码 / 正确登录 / me | `401` / `200` / `200` |
| 未登录写接口 | `403` |
| 会员 CRUD、课程上下架、文章下线 | `200/201`，列表可见 |
| 通过入会申请 | 自动写入会员名录 |
| 未登录 `/admin` | `307 → /login?next=/admin` |

**Postgres 模式（本机 PostgreSQL 16，端口 5433）**

| 场景 | 结果 |
|---|---|
| 首次请求自动建表 | 7 张表（users/sessions/members/applications/courses/articles/leads） |
| 种子数据 | 6 位会员、6 门课程、6 篇文章、6 条申请 |
| 登录 + 会话 | `200`，会话存于 PG `sessions` |
| 新建会员 / 通过申请 | 会员数 6 → 8 |
| 课程下架 / 文章下线 / 线索 | PG 直查全部一致 |
| `pnpm build` | 通过 |

**业务闭环（SQLite 实测）**

| 场景 | 结果 |
|---|---|
| 会员登录后订单列表 | 2 笔种子订单（课程 ¥3,980 + 年费 ¥6,800） |
| 创建课程订单 | `201`，状态待支付 |
| 支付课程订单 | `200`，报名记录 +1，课程报名数 18→19 |
| 重复报名同一课程 | `409` |
| 支付会员订单（副会长） | `200`，用户等级 2→3，有效期 2027-06-30→2028-06-30 |
| 取消待支付订单 | `200`，状态已取消 |
| 管理员退款 | `200`，状态已退款 |
| 游客下单 | `401` |
| 会员中心 SSR | 显示 3 笔订单、1 门已报课程、3 档续费套餐 |
| 后台订单页 | `200`，含会员信息与退款操作 |
| Postgres 模式 | 订单表/种子/支付均正常（9 张表） |

**短信登录**

| 场景 | 结果 |
|---|---|
| 发送验证码 | `200`，返回 `devCode`（mock 模式），服务端日志同步打印 |
| 60 秒内重复发送 | `429` |
| 错误验证码 | `400`，提示剩余尝试次数 |
| 正确验证码 | `200`，自动注册并建立会话，可访问 `/member` |
| 验证码复用 | `400 已使用` |
| Postgres 模式 | 发送/校验同样正常 |

**封面上传**

| 场景 | 结果 |
|---|---|
| 未登录上传 | `403` |
| 管理员上传 PNG（local） | `201`，返回 `/api/uploads/...`，`GET` 返回 `200 image/png` |
| 非图片类型 | `415` |
| 超过 2MB | `413` |
| 绑定课程后 | 课程接口与详情页均带封面，卡片正常渲染 |
| S3 驱动（s3rver 验证） | `driver=s3`，返回对象 URL，下载 `200` 且 **MD5 与源文件一致** |


**后台补全（SQLite 实测）**

| 场景 | 结果 |
|---|---|
| 活动列表 / 新建 / 改状态 / 删除 | 全部 `200/201`，种子 3 场活动 |
| 线索列表 / 改状态 / 存备注 | `200`，L1 状态与备注已落库 |
| 平台设置读写 | `200`，保存后可读回 |
| 修改密码 | `200`，新密码可登录，旧密码失效 |
| 三个页面 | `/admin/events`、`/admin/leads`、`/admin/settings` 均 `200` |
| Postgres 回归 | 活动 3、线索 3、设置可读，`/api/health` 正常 |

**Docker**

| 场景 | 结果 |
|---|---|
| `docker build` | 成功（`tiantian-web:latest`） |
| 容器冒烟（SQLite 模式） | 首页 `200`、会员接口 6 条、登录 `200` |
| `docker compose config` | 校验通过 |

> 本地验证用的 Postgres 实例：数据目录 `web/.pgdata`（已 gitignore），端口 5433。
> 停止：`pg_ctl -D web/.pgdata stop`；重新启动见上文命令。
