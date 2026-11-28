"use client";

import { useCallback, useEffect, useState } from "react";

export type MemberRow = {
  id: string;
  short: string;
  name: string;
  industry: string;
  city: string;
  desc: string;
  contact: string;
  phone: string;
  level: number;
  status: string;
  expiry: string;
};

const LEVELS = ["普通会员", "理事单位", "副会长单位"];
const label = (l: number) => LEVELS[l - 1] ?? "普通会员";
const badge = (s: string) => (s === "正常" ? "badge-ok" : s === "待缴费" ? "badge-wait" : "badge-gray");

const blank = (): MemberRow => ({
  id: "",
  short: "",
  name: "",
  industry: "智能制造",
  city: "广州",
  desc: "",
  contact: "",
  phone: "",
  level: 1,
  status: "正常",
  expiry: "2027-12-31",
});

export default function MembersAdmin() {
  const [list, setList] = useState<MemberRow[]>([]);
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("全部会员");
  const [editing, setEditing] = useState<MemberRow | null>(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const r = await fetch(`/api/members?q=${encodeURIComponent(q)}`);
    setList(await r.json());
  }, [q]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = level === "全部会员" ? list : list.filter((m) => label(m.level) === level);

  const save = async () => {
    if (!editing) return;
    if (!editing.name.trim()) {
      setErr("企业名称必填");
      return;
    }
    setBusy(true);
    setErr("");
    const isNew = !editing.id;
    const r = await fetch(isNew ? "/api/members" : `/api/members/${editing.id}`, {
      method: isNew ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) {
      setErr(d.error || "保存失败");
      return;
    }
    setMsg(isNew ? "已新建会员" : "已保存修改");
    setEditing(null);
    load();
  };

  const remove = async (m: MemberRow) => {
    if (!window.confirm(`确认删除「${m.name}」？`)) return;
    const r = await fetch(`/api/members/${m.id}`, { method: "DELETE" });
    if (r.ok) {
      setMsg("已删除");
      load();
    } else {
      setErr("删除失败");
    }
  };

  const set = (patch: Partial<MemberRow>) => setEditing((e) => (e ? { ...e, ...patch } : e));

  return (
    <>
      <div className="panel">
        <div className="admin-toolbar">
          <div className="left">
            {["全部会员", ...LEVELS].map((l) => (
              <button key={l} className={"chip" + (l === level ? " is-active" : "")} onClick={() => setLevel(l)}>
                {l}
              </button>
            ))}
          </div>
          <div className="left">
            <label className="searchbar">
              <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" /></svg>
              <input
                type="text"
                placeholder="搜索企业 / 主营"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </label>
            <button className="btn btn-gold btn-sm" onClick={() => { setEditing(blank()); setMsg(""); setErr(""); }}>
              新建会员
            </button>
          </div>
        </div>

        {msg ? <p className="form-hint" style={{ color: "#2E7D32", marginBottom: 12 }}>{msg}</p> : null}

        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>企业</th><th>联系人</th><th>手机号</th><th>会员等级</th><th>状态</th><th>到期日</th><th>操作</th></tr></thead>
            <tbody>
              {filtered.map((m) => (
                <tr key={m.id}>
                  <td>
                    <div className="cell-flex">
                      <span className="thumb" style={{ width: 36, height: 36, borderRadius: 9 }} />
                      <span className="t-strong">{m.name}</span>
                    </div>
                  </td>
                  <td>{m.contact}</td>
                  <td>{m.phone}</td>
                  <td>{label(m.level)}</td>
                  <td><span className={"badge " + badge(m.status)}>{m.status}</span></td>
                  <td>{m.expiry}</td>
                  <td>
                    <a className="link-mini" style={{ cursor: "pointer" }} onClick={() => { setEditing({ ...m }); setMsg(""); setErr(""); }}>编辑</a>
                    <a className="link-mini" style={{ cursor: "pointer", color: "#C62828" }} onClick={() => remove(m)}>删除</a>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 ? <tr><td colSpan={7}>没有匹配的会员</td></tr> : null}
            </tbody>
          </table>
        </div>

        <div className="pager right">
          <span className="disabled">上一页</span>
          <a className="is-active" href="#">1</a>
          <a href="#">下一页</a>
        </div>
      </div>

      {editing ? (
        <div className="panel">
          <div className="panel-head">
            <h2>{editing.id ? "编辑会员" : "新建会员"}</h2>
            <a style={{ cursor: "pointer" }} onClick={() => setEditing(null)}>收起</a>
          </div>
          <div className="form-grid">
            <div className="field">
              <label>企业名称 <span className="req">*</span></label>
              <input value={editing.name} onChange={(e) => set({ name: e.target.value, short: e.target.value.slice(0, 2) })} />
            </div>
            <div className="field"><label>联系人</label><input value={editing.contact} onChange={(e) => set({ contact: e.target.value })} /></div>
            <div className="field"><label>手机号</label><input value={editing.phone} onChange={(e) => set({ phone: e.target.value })} /></div>
            <div className="field">
              <label>会员等级</label>
              <select value={label(editing.level)} onChange={(e) => set({ level: LEVELS.indexOf(e.target.value) + 1 })}>
                {LEVELS.map((l) => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div className="field"><label>到期日</label><input value={editing.expiry} onChange={(e) => set({ expiry: e.target.value })} /></div>
            <div className="field">
              <label>状态</label>
              <select value={editing.status} onChange={(e) => set({ status: e.target.value })}>
                <option>正常</option><option>待缴费</option><option>已过期</option><option>已冻结</option>
              </select>
            </div>
            <div className="field"><label>行业</label><input value={editing.industry} onChange={(e) => set({ industry: e.target.value })} /></div>
            <div className="field"><label>城市</label><input value={editing.city} onChange={(e) => set({ city: e.target.value })} /></div>
            <div className="field full"><label>一句话简介</label><textarea value={editing.desc} onChange={(e) => set({ desc: e.target.value })} /></div>
          </div>
          {err ? <p className="form-hint" style={{ color: "#C62828", marginTop: 10 }}>{err}</p> : null}
          <div className="form-foot">
            <button className="btn btn-gold" type="button" onClick={save} disabled={busy}>{busy ? "保存中…" : "保存"}</button>
            <button className="btn btn-outline-dark" type="button" onClick={() => setEditing(null)}>取消</button>
          </div>
        </div>
      ) : null}
    </>
  );
}
