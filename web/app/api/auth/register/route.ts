import { NextResponse } from "next/server";
import { findUserByPhone, createUser, createSession } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { SESSION_COOKIE, cookieOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const phone = String(body.phone || "").trim();
  const password = String(body.password || "");
  const name = String(body.name || "").trim();
  const company = String(body.company || "").trim();

  if (!/^1\d{10}$/.test(phone)) return NextResponse.json({ error: "请输入正确的 11 位手机号" }, { status: 400 });
  if (password.length < 6) return NextResponse.json({ error: "密码至少 6 位" }, { status: 400 });
  if (await findUserByPhone(phone)) return NextResponse.json({ error: "该手机号已注册，请直接登录" }, { status: 409 });

  const user = await createUser({ phone, password: hashPassword(password), name: name || "会员用户", company });
  const { token } = await createSession(user.id);
  const res = NextResponse.json({ user });
  res.cookies.set(SESSION_COOKIE, token, cookieOptions());
  return res;
}
