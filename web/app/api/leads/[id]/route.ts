import { NextResponse } from "next/server";
import { updateLead } from "@/lib/db";
import { currentUser, isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const STATUS = ["待跟进", "跟进中", "已签约", "已流失"];

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  if (!isAdmin(await currentUser())) return NextResponse.json({ error: "无权限" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  if (body.status && !STATUS.includes(String(body.status))) {
    return NextResponse.json({ error: "状态不合法" }, { status: 400 });
  }
  return NextResponse.json({ ok: await updateLead(params.id, body) });
}
