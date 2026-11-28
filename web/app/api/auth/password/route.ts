import { NextResponse } from "next/server";
import { updateUserPassword } from "@/lib/db";
import { findUserByPhone } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { currentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "请先登录" }, { status: 401 });

  const { oldPassword, newPassword } = await req.json().catch(() => ({}));
  if (!oldPassword || !newPassword) return NextResponse.json({ error: "请填写原密码与新密码" }, { status: 400 });
  if (String(newPassword).length < 6) return NextResponse.json({ error: "新密码至少 6 位" }, { status: 400 });

  const row = await findUserByPhone(user.phone);
  if (!row || !verifyPassword(String(oldPassword), row.password)) {
    return NextResponse.json({ error: "原密码不正确" }, { status: 400 });
  }

  await updateUserPassword(user.id, hashPassword(String(newPassword)));
  return NextResponse.json({ ok: true });
}
