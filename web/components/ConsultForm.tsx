"use client";

import { useState, type FormEvent } from "react";
import Icon from "@/components/Icon";

const NEEDS = ["企业商学院搭建", "企业内训", "心理咨询", "组织咨询"];

export default function ConsultForm() {
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setErr("");
    const r = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        company: fd.get("company"),
        contact: fd.get("contact"),
        phone: fd.get("phone"),
        need: fd.get("need"),
        message: fd.get("message"),
      }),
    });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) {
      setErr(d.error || "提交失败，请稍后重试");
      return;
    }
    setSent(true);
  };

  return (
    <div className="consult-grid">
      <form className="form" onSubmit={submit}>
        <div className="section-head left" style={{ marginBottom: 24 }}>
          <p className="kicker">预约咨询</p>
          <h2 className="section-title" style={{ fontSize: "clamp(24px,2.6vw,32px)" }}>说说你的需求，我们 1 个工作日内联系</h2>
        </div>

        {sent ? (
          <div className="form-success">
            <b>提交成功</b>
            <p>我们已收到你的需求，顾问会在 1 个工作日内与你联系。（可在运营后台「数据看板」查看该线索）</p>
            <button type="button" className="btn btn-outline-dark" onClick={() => setSent(false)}>再填一份</button>
          </div>
        ) : (
          <>
            <div className="form-grid">
              <div className="field"><label>企业名称 <span className="req">*</span></label><input name="company" type="text" placeholder="请输入企业名称" required /></div>
              <div className="field"><label>联系人 <span className="req">*</span></label><input name="contact" type="text" placeholder="请输入姓名" required /></div>
              <div className="field"><label>联系电话 <span className="req">*</span></label><input name="phone" type="tel" placeholder="请输入手机号" required /></div>
              <div className="field">
                <label>需求类型</label>
                <select name="need" defaultValue="">
                  <option value="" disabled>请选择需求类型</option>
                  {NEEDS.map((n) => <option key={n}>{n}</option>)}
                </select>
              </div>
              <div className="field full"><label>需求描述</label><textarea name="message" placeholder="简单描述企业现状与希望解决的问题" /></div>
            </div>
            {err ? <p className="form-hint" style={{ color: "#C62828", marginTop: 10 }}>{err}</p> : null}
            <div className="form-foot">
              <button className="btn btn-gold" type="submit" disabled={busy}>{busy ? "提交中…" : "提交需求"}</button>
              <span className="form-hint">提交即表示同意《隐私政策》，信息仅用于本次联系。</span>
            </div>
          </>
        )}
      </form>

      <aside className="consult-aside">
        <h4>为什么选择天天商盟</h4>
        <p className="sub">专业 + 资源 + 陪跑，三重保障</p>
        <ul>
          <li>
            <span className="ci"><Icon name="shield" /></span>
            <div><b>专业背书</b><span>全国百强讲师、国际认证心理咨询师团队直接服务。</span></div>
          </li>
          <li>
            <span className="ci"><Icon name="network" /></span>
            <div><b>资源支持</b><span>依托万企汇与商协会生态，连接行业资源与专家。</span></div>
          </li>
          <li>
            <span className="ci"><Icon name="target" /></span>
            <div><b>落地陪跑</b><span>不止给方案，更陪着企业把动作做出来、把结果拿到。</span></div>
          </li>
        </ul>
      </aside>
    </div>
  );
}
