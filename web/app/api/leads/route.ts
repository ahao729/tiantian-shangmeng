import { NextResponse } from "next/server";
import { createLead } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (!body.company || !body.contact || !body.phone) {
    return NextResponse.json({ error: "企业名称、联系人、电话为必填" }, { status: 400 });
  }
  const id = await createLead(body);
  return NextResponse.json({ ok: true, id }, { status: 201 });
}
