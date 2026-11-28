/**
 * 解析数据库连接串。
 * 兼容 Vercel / Neon 集成常见注入名：
 * - DATABASE_URL（首选）
 * - POSTGRES_URL / POSTGRES_PRISMA_URL / POSTGRES_URL_NON_POOLING
 * - STORAGE_URL（Vercel 存储集成自定义前缀 STORAGE 时生成）
 * 仅接受 postgres 协议，避免误用其他存储的 URL。
 */
const CANDIDATES = [
  "DATABASE_URL",
  "POSTGRES_URL",
  "POSTGRES_PRISMA_URL",
  "POSTGRES_URL_NON_POOLING",
  "STORAGE_URL",
] as const;

const isPostgres = (v?: string) => !!v && /^postgres(ql)?:\/\//i.test(v);

export function databaseUrl(): string | undefined {
  for (const key of CANDIDATES) {
    const v = process.env[key];
    if (isPostgres(v)) return v;
  }
  return undefined;
}
