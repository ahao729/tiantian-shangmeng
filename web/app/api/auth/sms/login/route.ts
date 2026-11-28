import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import {
  bumpSmsAttempts,
  createSession,
  createUser,
  findUserByPhone,
  latestSmsCode,
  markSmsUsed,
} from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { MAX_ATTEMPTS, verifyCodeHash } from "@/lib/sms";
import { SESSION_COOKIE, cookieOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const phone = String(body.phone || "").trim();
  const code = String(body.code || "").trim();

  if (!/^1\d{10}$/.test(phone)) return NextResponse.json({ error: "手机号格式不正确" }, { status: 400 });
  if (!/^\d{6}$/.test(code)) return NextResponse.json({ error: "请输入 6 位验证码" }, { status: 400 });

  const record = await latestSmsCode(phone);
  if (!record) return NextResponse.json({ error: "请先获取验证码" }, { status: 400 });
  if (Number(record.used) === 1) return NextResponse.json({ error: "验证码已使用，请重新获取" }, { status: 400 });
  if (Number(record.expires_at) < Date.now()) return NextResponse.json({ error: "验证码已过期，请重新获取" }, { status: 400 });
  if (Number(record.attempts) >= MAX_ATTEMPTS) {
    return NextResponse.json({ error: "验证码错误次数过多，请重新获取" }, { status: 429 });
  }

  if (!verifyCodeHash(phone, code, String(record.code_hash))) {
    const attempts = await bumpSmsAttempts(record.id);
    return NextResponse.json(
      { error: `验证码不正确（还可尝试 ${Math.max(MAX_ATTEMPTS - attempts, 0)} 次）` },
      { status: 400 }
    );
  }

  await markSmsUsed(record.id);

  let user = await findUserByPhone(phone);
  if (!user) {
    user = await createUser({
      phone,
      password: hashPassword(randomUUID()),
      name: "会员用户",
    });
  }

  const { token } = await createSession(user.id);
  const res = NextResponse.json({ user });
  res.cookies.set(SESSION_COOKIE, token, cookieOptions());
  return res;
}
