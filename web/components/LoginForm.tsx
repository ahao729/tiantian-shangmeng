"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Tab = "password" | "sms" | "register";

export default function LoginForm() {
  const [tab, setTab] = useState<Tab>("password");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [err, setErr] = useState("");
  const [hint, setHint] = useState("");
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const router = useRouter();

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const afterLogin = (user?: { role?: string }) => {
    const next = new URLSearchParams(window.location.search).get("next");
    router.push(next || (user?.role === "admin" ? "/admin" : "/member"));
    router.refresh();
  };

  const submitPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    const url = tab === "register" ? "/api/auth/register" : "/api/auth/login";
    const payload = tab === "register" ? { phone, password, name, company } : { phone, password };
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const d = await r.json().catch(() => ({}));
    setLoading(false);
    if (!r.ok) return setErr(d.error || "操作失败，请稍后重试");
    afterLogin(d.user);
  };

  const sendCode = async () => {
    if (countdown > 0) return;
    setErr("");
    setHint("");
    if (!/^1\d{10}$/.test(phone)) return setErr("请先输入正确的手机号");
    const r = await fetch("/api/auth/sms/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return setErr(d.error || "验证码发送失败");
    setCountdown(60);
    if (d.devCode) {
      setHint(`当前为演示环境（未接短信网关），验证码：${d.devCode}`);
      setCode(d.devCode);
    } else {
      setHint("验证码已发送，请查收短信");
    }
  };

  const submitSms = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    const r = await fetch("/api/auth/sms/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, code }),
    });
    const d = await r.json().catch(() => ({}));
    setLoading(false);
    if (!r.ok) return setErr(d.error || "登录失败");
    afterLogin(d.user);
  };

  return (
    <div className="auth">
      <Link className="auth-back" href="/">← 返回首页</Link>
      <div className="auth-card">
        <div className="brand auth-logo">
          <img className="brand-seal" src="/images/logo-seal.png" alt="天天商盟" width={44} height={44} />
          <span className="brand-text">
            <strong>天天商盟</strong>
            <small>Tiantian Business Alliance</small>
          </span>
        </div>
        <h1>欢迎回来</h1>
        <p className="sub">登录后可查看会员权益、报名课程、管理企业资料</p>

        <div className="auth-tabs">
          <button type="button" className={tab === "password" ? "is-active" : undefined} onClick={() => { setTab("password"); setErr(""); setHint(""); }}>密码登录</button>
          <button type="button" className={tab === "sms" ? "is-active" : undefined} onClick={() => { setTab("sms"); setErr(""); setHint(""); }}>验证码登录</button>
          <button type="button" className={tab === "register" ? "is-active" : undefined} onClick={() => { setTab("register"); setErr(""); setHint(""); }}>注册</button>
        </div>

        {tab === "sms" ? (
          <form onSubmit={submitSms}>
            <div className="auth-field">
              <label>手机号</label>
              <input type="tel" placeholder="11 位手机号" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>
            <div className="auth-field">
              <label>验证码</label>
              <div className="row">
                <input type="text" inputMode="numeric" placeholder="6 位验证码" value={code} onChange={(e) => setCode(e.target.value)} required />
                <button type="button" className="code-btn" onClick={sendCode} disabled={countdown > 0}>
                  {countdown > 0 ? `${countdown}s` : "获取验证码"}
                </button>
              </div>
            </div>
            {hint ? <p className="auth-hint">{hint}</p> : null}
            {err ? <p className="auth-error">{err}</p> : null}
            <button className="btn btn-gold auth-submit" type="submit" disabled={loading}>
              {loading ? "登录中…" : "验证码登录"}
            </button>
            <p className="auth-legal">未注册的手机号验证成功后将自动创建会员账号</p>
          </form>
        ) : (
          <form onSubmit={submitPassword}>
            <div className="auth-field">
              <label>手机号</label>
              <input type="tel" placeholder="11 位手机号" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>
            <div className="auth-field">
              <label>密码</label>
              <input type="password" placeholder="至少 6 位" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>

            {tab === "register" ? (
              <>
                <div className="auth-field"><label>称呼</label><input type="text" placeholder="如：张先生" value={name} onChange={(e) => setName(e.target.value)} /></div>
                <div className="auth-field"><label>企业名称（选填）</label><input type="text" placeholder="注册后可完善" value={company} onChange={(e) => setCompany(e.target.value)} /></div>
              </>
            ) : null}

            {err ? <p className="auth-error">{err}</p> : null}

            <button className="btn btn-gold auth-submit" type="submit" disabled={loading}>
              {loading ? "处理中…" : tab === "register" ? "注册并登录" : "登录"}
            </button>

            {tab === "password" ? (
              <>
                <div className="auth-alt">或</div>
                <div className="auth-social">
                  <a href="#">微信登录</a>
                  <a href="#">忘记密码</a>
                </div>
              </>
            ) : null}
          </form>
        )}

        <div className="auth-demo">
          <b>演示账号</b>
          <p>管理员：13800000000 / admin123<br />会员：13900000000 / member123</p>
        </div>
      </div>
    </div>
  );
}
