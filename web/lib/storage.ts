import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export type StorageDriver = "local" | "s3";

const pick = (keys: string[]): string | undefined => {
  for (const k of keys) {
    const v = process.env[k];
    if (v) return v;
  }
  return undefined;
};

/** 兼容自有命名与 Vercel「Amazon S3」集成注入的 AWS_* 命名 */
export const bucket = pick(["S3_BUCKET", "S3_BUCKET_NAME", "AWS_BUCKET", "AWS_BUCKET_NAME"]);

export const driver: StorageDriver = bucket ? "s3" : "local";

export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
export const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const KEY_RE = /^[A-Za-z0-9/_-]+\.(jpg|jpeg|png|webp)$/;

const region = () => pick(["S3_REGION", "AWS_REGION"]) || "us-east-1";
const accessKeyId = () => pick(["S3_ACCESS_KEY_ID", "AWS_ACCESS_KEY_ID"]);
const secretAccessKey = () => pick(["S3_SECRET_ACCESS_KEY", "AWS_SECRET_ACCESS_KEY"]);

export function newKey(mime: string): string {
  const ext = ALLOWED_TYPES[mime] || "jpg";
  const d = new Date();
  const ym = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  return `${ym}/${randomUUID()}.${ext}`;
}

function localRoot() {
  return path.join(process.cwd(), "data", "uploads");
}

async function s3Client() {
  const { S3Client } = await import("@aws-sdk/client-s3");
  const id = accessKeyId();
  return new S3Client({
    region: region(),
    endpoint: process.env.S3_ENDPOINT || undefined,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "0",
    credentials: id ? { accessKeyId: id, secretAccessKey: secretAccessKey() || "" } : undefined,
  });
}

export async function putObject(key: string, body: Buffer, contentType: string): Promise<string> {
  if (!KEY_RE.test(key)) throw new Error("非法的文件路径");

  if (driver === "local") {
    const full = path.join(localRoot(), key);
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, body);
    return `/api/uploads/${key}`;
  }

  const { PutObjectCommand } = await import("@aws-sdk/client-s3");
  const client = await s3Client();
  await client.send(new PutObjectCommand({ Bucket: bucket!, Key: key, Body: body, ContentType: contentType }));

  // 有 CDN 前缀则直连；否则统一走应用内代理（无需把桶设为公开）
  const base = process.env.S3_PUBLIC_BASE;
  return base ? `${base.replace(/\/$/, "")}/${key}` : `/api/uploads/${key}`;
}

const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

const mimeOf = (key: string) => MIME_BY_EXT[key.split(".").pop()!.toLowerCase()] || "application/octet-stream";

/** 读取对象：本地读磁盘，S3 走 GetObject（由应用代理输出，桶可以是私有的） */
export async function readObject(key: string): Promise<{ body: Buffer; contentType: string } | null> {
  if (!KEY_RE.test(key)) return null;

  if (driver === "local") {
    const full = path.join(localRoot(), key);
    if (!full.startsWith(localRoot() + path.sep)) return null;
    try {
      return { body: await fs.readFile(full), contentType: mimeOf(key) };
    } catch {
      return null;
    }
  }

  try {
    const { GetObjectCommand } = await import("@aws-sdk/client-s3");
    const client = await s3Client();
    const res = await client.send(new GetObjectCommand({ Bucket: bucket!, Key: key }));
    const bytes = await (res.Body as { transformToByteArray(): Promise<Uint8Array> }).transformToByteArray();
    return { body: Buffer.from(bytes), contentType: res.ContentType || mimeOf(key) };
  } catch {
    return null;
  }
}
