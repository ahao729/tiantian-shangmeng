import { NextResponse } from "next/server";
import { currentUser, isAdmin } from "@/lib/auth";
import { ALLOWED_TYPES, MAX_UPLOAD_BYTES, driver, newKey, putObject } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!isAdmin(await currentUser())) {
    return NextResponse.json({ error: "无权限" }, { status: 403 });
  }

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "请选择要上传的文件" }, { status: 400 });
  }
  if (!ALLOWED_TYPES[file.type]) {
    return NextResponse.json({ error: "仅支持 JPG / PNG / WebP 图片" }, { status: 415 });
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "图片不能超过 2MB" }, { status: 413 });
  }

  const key = newKey(file.type);
  const body = Buffer.from(await file.arrayBuffer());
  try {
    const url = await putObject(key, body, file.type);
    return NextResponse.json({ url, key, driver }, { status: 201 });
  } catch (e) {
    console.error("[upload] failed", e);
    return NextResponse.json({ error: "上传失败，请稍后重试" }, { status: 500 });
  }
}
