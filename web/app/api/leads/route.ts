import { NextResponse } from "next/server";
import { createLead, listLeads } from "@/lib/db";
import { currentUser, isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isAdmin(await currentUser())) return NextResponse.json({ error: "无权限" }, { status: 403 });
  return NextResponse.json(await listLeads());
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (!body.company || !body.contact || !body.phone) {
    return NextResponse.json({ error: "企业名称、联系人、电话为必填" }, { status: 400 });
  }
  const id = await createLead(body);
  return NextResponse.json({ ok: true, id }, { status: 201 });
}
