"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function MemberProfileForm({ name, company }: { name: string; company: string }) {
  const router = useRouter();
  const [form, setForm] = useState({ name, company });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    setErr("");
    setMsg("");
    const r = await fetch("/api/members/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setBusy(false);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return setErr(d.error || "保存失败");
    setMsg("资料已更新");
    router.refresh();
  };

  return (
    <>
      <div className="form-grid">
        <div className="field"><label>联系人</label>
          <input value={form.name} onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))} />
        </div>
        <div className="field"><label>企业名称</label>
          <input value={form.company} onChange={(e) => setForm((s) => ({ ...s, company: e.target.value }))} />
        </div>
      </div>
      {err ? <p className="form-hint" style={{ color: "#C62828", marginTop: 10 }}>{err}</p> : null}
      {msg ? <p className="form-hint" style={{ color: "#2E7D32", marginTop: 10 }}>{msg}</p> : null}
      <div className="form-foot">
        <button className="btn btn-gold" type="button" onClick={save} disabled={busy}>{busy ? "保存中…" : "保存资料"}</button>
      </div>
    </>
  );
}

export function MemberPasswordForm() {
  const [oldPwd, setOldPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setErr("");
    setMsg("");
    const r = await fetch("/api/auth/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ oldPassword: oldPwd, newPassword: newPwd }),
    });
    setBusy(false);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return setErr(d.error || "修改失败");
    setMsg("密码已更新，下次登录请使用新密码");
    setOldPwd("");
    setNewPwd("");
  };

  return (
    <>
      <div className="form-grid">
        <div className="field"><label>原密码</label>
          <input type="password" value={oldPwd} onChange={(e) => setOldPwd(e.target.value)} />
        </div>
        <div className="field"><label>新密码（至少 6 位）</label>
          <input type="password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} />
        </div>
      </div>
      {err ? <p className="form-hint" style={{ color: "#C62828", marginTop: 10 }}>{err}</p> : null}
      {msg ? <p className="form-hint" style={{ color: "#2E7D32", marginTop: 10 }}>{msg}</p> : null}
      <div className="form-foot">
        <button className="btn btn-outline-dark" type="button" onClick={submit} disabled={busy || !oldPwd || !newPwd}>
          {busy ? "提交中…" : "修改密码"}
        </button>
        <span className="form-hint">演示账号密码会在每次部署启动时被校正回默认值</span>
      </div>
    </>
  );
}
