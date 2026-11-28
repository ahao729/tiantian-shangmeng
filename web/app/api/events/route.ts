import { NextResponse } from "next/server";
import { createEvent, listEvents } from "@/lib/db";
import { currentUser, isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await listEvents());
}

export async function POST(req: Request) {
  if (!isAdmin(await currentUser())) return NextResponse.json({ error: "无权限" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  if (!body.title) return NextResponse.json({ error: "活动名称必填" }, { status: 400 });
  return NextResponse.json(await createEvent(body), { status: 201 });
}
