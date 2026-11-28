import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export type StorageDriver = "local" | "s3";

export const driver: StorageDriver = process.env.S3_BUCKET ? "s3" : "local";

export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
export const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const KEY_RE = /^[A-Za-z0-9/_-]+\.(jpg|jpeg|png|webp)$/;

export function newKey(mime: string): string {
  const ext = ALLOWED_TYPES[mime] || "jpg";
  const d = new Date();
  const ym = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  return `${ym}/${randomUUID()}.${ext}`;
}

function localRoot() {
  return path.join(process.cwd(), "data", "uploads");
}

export async function putObject(key: string, body: Buffer, contentType: string): Promise<string> {
  if (!KEY_RE.test(key)) throw new Error("非法的文件路径");

  if (driver === "local") {
    const full = path.join(localRoot(), key);
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, body);
    return `/api/uploads/${key}`;
  }

  const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
  const bucket = process.env.S3_BUCKET!;
  const endpoint = process.env.S3_ENDPOINT || undefined;
  const client = new S3Client({
    region: process.env.S3_REGION || "us-east-1",
    endpoint,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "0",
    credentials: process.env.S3_ACCESS_KEY_ID
      ? { accessKeyId: process.env.S3_ACCESS_KEY_ID, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "" }
      : undefined,
  });
  await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: contentType }));

  const base = process.env.S3_PUBLIC_BASE;
  if (base) return `${base.replace(/\/$/, "")}/${key}`;
  if (endpoint) return `${endpoint.replace(/\/$/, "")}/${bucket}/${key}`;
  return `https://${bucket}.s3.${process.env.S3_REGION || "us-east-1"}.amazonaws.com/${key}`;
}

const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

/** 仅本地驱动可用：读取已上传文件 */
export async function readLocalObject(key: string): Promise<{ body: Buffer; contentType: string } | null> {
  if (driver !== "local" || !KEY_RE.test(key)) return null;
  const full = path.join(localRoot(), key);
  const root = localRoot();
  if (!full.startsWith(root + path.sep)) return null;
  try {
    const body = await fs.readFile(full);
    const ext = key.split(".").pop()!.toLowerCase();
    return { body, contentType: MIME_BY_EXT[ext] || "application/octet-stream" };
  } catch {
    return null;
  }
}
