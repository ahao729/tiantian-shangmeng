# 天天商盟 Web（Next.js）
FROM node:22-alpine AS base
RUN corepack enable
WORKDIR /app

# 依赖层（利用缓存）
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# 源码与构建
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm build

ENV NODE_ENV=production
EXPOSE 3100
CMD ["pnpm", "start"]
