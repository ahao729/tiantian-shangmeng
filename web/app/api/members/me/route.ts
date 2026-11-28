import { NextResponse } from "next/server";
import { updateUserProfile } from "@/lib/db";
import { currentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "请先登录" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const patch: Record<string, string> = {};
  if (typeof body.name === "string" && body.name.trim()) patch.name = body.name.trim();
  if (typeof body.company === "string") patch.company = body.company.trim();
  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "没有可保存的内容" }, { status: 400 });
  }

  await updateUserProfile(user.id, patch);
  return NextResponse.json({ ok: true });
}
