import { NextResponse } from "next/server";
import { findUserByPhone, createSession } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { SESSION_COOKIE, cookieOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const { phone, password } = await req.json().catch(() => ({}));
  if (!phone || !password) return NextResponse.json({ error: "请输入手机号和密码" }, { status: 400 });

  const user = await findUserByPhone(String(phone));
  if (!user || !verifyPassword(String(password), user.password)) {
    return NextResponse.json({ error: "手机号或密码不正确" }, { status: 401 });
  }

  const { token } = await createSession(user.id);
  const res = NextResponse.json({
    user: { id: user.id, phone: user.phone, name: user.name, company: user.company, role: user.role, level: user.level, status: user.status, expiry: user.expiry },
  });
  res.cookies.set(SESSION_COOKIE, token, cookieOptions());
  return res;
}
