import { NextResponse } from "next/server";
import { updateArticle } from "@/lib/db";
import { currentUser, isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  if (!isAdmin(await currentUser())) return NextResponse.json({ error: "无权限" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  return NextResponse.json({ ok: await updateArticle(params.id, body) });
}
