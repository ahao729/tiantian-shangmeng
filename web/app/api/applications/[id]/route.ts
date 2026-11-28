import { NextResponse } from "next/server";
import { updateApplication } from "@/lib/db";
import { currentUser, isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  if (!isAdmin(await currentUser())) return NextResponse.json({ error: "无权限" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const status = String(body.status || "");
  if (!["待审核", "已通过", "已驳回"].includes(status)) {
    return NextResponse.json({ error: "状态不合法" }, { status: 400 });
  }
  await updateApplication(params.id, status);
  return NextResponse.json({ ok: true, status });
}
