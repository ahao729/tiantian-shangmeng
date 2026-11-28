import { NextResponse } from "next/server";
import { listMembers, createMember } from "@/lib/db";
import { currentUser, isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const industry = searchParams.get("industry") || "";
  const q = (searchParams.get("q") || "").trim();
  return NextResponse.json(await listMembers({ industry, q }));
}

export async function POST(req: Request) {
  if (!isAdmin(await currentUser())) return NextResponse.json({ error: "无权限" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  if (!body.name) return NextResponse.json({ error: "企业名称必填" }, { status: 400 });
  return NextResponse.json(await createMember(body), { status: 201 });
}
