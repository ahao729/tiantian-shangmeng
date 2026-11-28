import { NextResponse } from "next/server";
import { getSettings, saveSettings } from "@/lib/db";
import { currentUser, isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const ALLOWED = ["site_name", "slogan", "phone", "email", "icp"];

export async function GET() {
  if (!isAdmin(await currentUser())) return NextResponse.json({ error: "无权限" }, { status: 403 });
  return NextResponse.json(await getSettings());
}

export async function PATCH(req: Request) {
  if (!isAdmin(await currentUser())) return NextResponse.json({ error: "无权限" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const patch: Record<string, string> = {};
  for (const k of ALLOWED) if (k in body) patch[k] = String(body[k] ?? "");
  if (Object.keys(patch).length === 0) return NextResponse.json({ error: "没有可保存的字段" }, { status: 400 });
  await saveSettings(patch);
  return NextResponse.json({ ok: true });
}
