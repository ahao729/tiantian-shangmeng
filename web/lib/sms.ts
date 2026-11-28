import { createHmac, randomInt } from "node:crypto";

const SECRET = process.env.SMS_SECRET || "tt-dev-sms-secret";

export const CODE_TTL_MS = 5 * 60 * 1000;
export const MAX_ATTEMPTS = 5;
export const RESEND_INTERVAL_MS = 60 * 1000;
export const HOURLY_LIMIT = 5;

export function generateCode(): string {
  return String(randomInt(0, 1000000)).padStart(6, "0");
}

export function hashCode(phone: string, code: string): string {
  return createHmac("sha256", SECRET).update(`${phone}:${code}`).digest("hex");
}

export function verifyCodeHash(phone: string, code: string, hash: string): boolean {
  const calc = hashCode(phone, code);
  if (calc.length !== hash.length) return false;
  // 定长比较
  let diff = 0;
  for (let i = 0; i < calc.length; i++) diff |= calc.charCodeAt(i) ^ hash.charCodeAt(i);
  return diff === 0;
}

export type SmsProviderResult = { ok: boolean; mock: boolean; error?: string };

/**
 * 短信发送抽象。
 * 默认 mock：不真正发送，仅在服务端日志打印，并在开发模式把验证码返回给前端便于测试。
 * 接入真实短信（阿里云/腾讯云）时，在此实现对应 SDK 调用即可，业务代码无需改动。
 */
export async function sendSmsCode(phone: string, code: string): Promise<SmsProviderResult> {
  const provider = process.env.SMS_PROVIDER || "mock";
  if (provider === "mock") {
    console.log(`[SMS][mock] ${phone} 验证码：${code}（${Math.round(CODE_TTL_MS / 60000)} 分钟内有效）`);
    return { ok: true, mock: true };
  }
  // 预留：接入真实短信服务
  console.error(`[SMS] 未实现的短信服务商：${provider}`);
  return { ok: false, mock: false, error: "短信服务未配置" };
}

/** 是否把验证码回传给前端（仅开发/演示环境） */
export function isDevMode(): boolean {
  return process.env.SMS_DEV_MODE !== "0" && (process.env.SMS_PROVIDER || "mock") === "mock";
}
