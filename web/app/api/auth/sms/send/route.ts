import { NextResponse } from "next/server";
import { countSmsSince, saveSmsCode } from "@/lib/db";
import {
  CODE_TTL_MS,
  HOURLY_LIMIT,
  RESEND_INTERVAL_MS,
  generateCode,
  hashCode,
  isDevMode,
  sendSmsCode,
} from "@/lib/sms";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const phone = String(body.phone || "").trim();
  if (!/^1\d{10}$/.test(phone)) {
    return NextResponse.json({ error: "请输入正确的 11 位手机号" }, { status: 400 });
  }

  const now = Date.now();
  if ((await countSmsSince(phone, now - RESEND_INTERVAL_MS)) > 0) {
    return NextResponse.json({ error: "请 60 秒后再获取验证码" }, { status: 429 });
  }
  if ((await countSmsSince(phone, now - 60 * 60 * 1000)) >= HOURLY_LIMIT) {
    return NextResponse.json({ error: "验证码获取过于频繁，请 1 小时后再试" }, { status: 429 });
  }

  const code = generateCode();
  await saveSmsCode({ phone, codeHash: hashCode(phone, code), expiresAt: now + CODE_TTL_MS });

  const result = await sendSmsCode(phone, code);
  if (!result.ok) {
    return NextResponse.json({ error: result.error || "验证码发送失败" }, { status: 502 });
  }

  return NextResponse.json({
    ok: true,
    mock: result.mock,
    expiresIn: Math.round(CODE_TTL_MS / 1000),
    devCode: isDevMode() ? code : undefined,
  });
}
