"use client";

import { useState } from "react";

type Fields = { site_name?: string; slogan?: string; phone?: string; email?: string; icp?: string };

const LABELS: { key: keyof Fields; label: string; placeholder: string }[] = [
  { key: "site_name", label: "平台名称", placeholder: "天天商盟" },
  { key: "slogan", label: "品牌标语", placeholder: "心向商海，行稳致远" },
  { key: "phone", label: "客服电话", placeholder: "400-000-0000" },
  { key: "email", label: "商务邮箱", placeholder: "business@example.com" },
  { key: "icp", label: "ICP 备案号", placeholder: "粤ICP备xxxxxxxx号" },
];

export default function SettingsForm({ initial }: { initial: Fields }) {
  const [form, setForm] = useState<Fields>(initial);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const [oldPwd, setOldPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [pwdMsg, setPwdMsg] = useState("");
  const [pwdErr, setPwdErr] = useState("");
  const [pwdBusy, setPwdBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    setErr("");
    const r = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setBusy(false);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return setErr(d.error || "保存失败");
    setMsg("已保存");
  };

  const changePassword = async () => {
    setPwdBusy(true);
    setPwdErr("");
    setPwdMsg("");
    const r = await fetch("/api/auth/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ oldPassword: oldPwd, newPassword: newPwd }),
    });
    setPwdBusy(false);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return setPwdErr(d.error || "修改失败");
    setPwdMsg("密码已更新，下次请用新密码登录");
    setOldPwd("");
    setNewPwd("");
  };

  return (
    <>
      <div className="panel">
        <div className="panel-head"><h2>平台信息</h2><span className="form-hint">已存入数据库；接入前台页脚可后续开启</span></div>
        <div className="form-grid">
          {LABELS.map((f) => (
            <div className={f.key === "slogan" || f.key === "icp" ? "field full" : "field"} key={f.key}>
              <label>{f.label}</label>
              <input
                value={form[f.key] ?? ""}
                placeholder={f.placeholder}
                onChange={(e) => setForm((s) => ({ ...s, [f.key]: e.target.value }))}
              />
            </div>
          ))}
        </div>
        {err ? <p className="form-hint" style={{ color: "#C62828", marginTop: 10 }}>{err}</p> : null}
        {msg ? <p className="form-hint" style={{ color: "#2E7D32", marginTop: 10 }}>{msg}</p> : null}
        <div className="form-foot">
          <button className="btn btn-gold" type="button" onClick={save} disabled={busy}>{busy ? "保存中…" : "保存设置"}</button>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head"><h2>账号安全</h2><span className="form-hint">修改当前管理员密码</span></div>
        <div className="form-grid">
          <div className="field"><label>原密码</label><input type="password" value={oldPwd} onChange={(e) => setOldPwd(e.target.value)} /></div>
          <div className="field"><label>新密码（至少 6 位）</label><input type="password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} /></div>
        </div>
        {pwdErr ? <p className="form-hint" style={{ color: "#C62828", marginTop: 10 }}>{pwdErr}</p> : null}
        {pwdMsg ? <p className="form-hint" style={{ color: "#2E7D32", marginTop: 10 }}>{pwdMsg}</p> : null}
        <div className="form-foot">
          <button className="btn btn-outline-dark" type="button" onClick={changePassword} disabled={pwdBusy || !oldPwd || !newPwd}>
            {pwdBusy ? "提交中…" : "修改密码"}
          </button>
          <span className="form-hint">演示账号密码会在每次部署启动时被校正回默认值，正式上线前请改用真实账号</span>
        </div>
      </div>
    </>
  );
}
