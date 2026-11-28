"use client";

import { useCallback, useEffect, useState } from "react";
import CoverUploader from "./CoverUploader";

type Row = {
  id: string;
  title: string;
  type: string;
  date: string;
  location: string;
  capacity: number;
  enrolled: number;
  status: string;
  description: string;
  cover_url?: string | null;
};

const TYPES = ["沙龙", "对接会", "峰会", "课程", "其他"];
const STATUS = ["报名中", "已结束", "草稿"];
const statusCls: Record<string, string> = { 报名中: "badge-ok", 已结束: "badge-gray", 草稿: "badge-wait" };

const blank = (): Row => ({
  id: "", title: "", type: "沙龙", date: "", location: "", capacity: 40, enrolled: 0, status: "草稿", description: "",
});

export default function EventsAdmin() {
  const [list, setList] = useState<Row[]>([]);
  const [editing, setEditing] = useState<Row | null>(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const r = await fetch("/api/events");
    setList(await r.json());
  }, []);

  useEffect(() => { load(); }, [load]);

  const set = (patch: Partial<Row>) => setEditing((e) => (e ? { ...e, ...patch } : e));

  const save = async () => {
    if (!editing) return;
    if (!editing.title.trim()) return setErr("活动名称必填");
    setBusy(true);
    setErr("");
    const isNew = !editing.id;
    const r = await fetch(isNew ? "/api/events" : `/api/events/${editing.id}`, {
      method: isNew ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    setBusy(false);
    if (!r.ok) {
      const d = await r.json().catch(() => ({}));
      return setErr(d.error || "保存失败");
    }
    setMsg(isNew ? "已创建活动" : "已保存");
    setEditing(null);
    load();
  };

  const remove = async (row: Row) => {
    if (!window.confirm(`确认删除「${row.title}」？`)) return;
    const r = await fetch(`/api/events/${row.id}`, { method: "DELETE" });
    if (r.ok) { setMsg("已删除"); load(); } else setErr("删除失败");
  };

  const changeStatus = async (row: Row, status: string) => {
    const r = await fetch(`/api/events/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (r.ok) { setMsg(`「${row.title}」已改为${status}`); load(); }
  };

  return (
    <>
      <div className="panel">
        <div className="admin-toolbar">
          <div className="left">
            <span className="form-hint">共 {list.length} 场活动</span>
          </div>
          <div className="left">
            <button className="btn btn-gold btn-sm" onClick={() => { setEditing(blank()); setMsg(""); setErr(""); }}>新建活动</button>
          </div>
        </div>

        {msg ? <p className="form-hint" style={{ color: "#2E7D32", marginBottom: 12 }}>{msg}</p> : null}

        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>封面</th><th>活动</th><th>类型</th><th>时间</th><th>地点</th><th>报名</th><th>状态</th><th>操作</th></tr></thead>
            <tbody>
              {list.map((row) => (
                <tr key={row.id}>
                  <td><CoverUploader id={row.id} kind="event" value={row.cover_url} onDone={load} compact /></td>
                  <td className="t-strong">{row.title}</td>
                  <td>{row.type}</td>
                  <td>{row.date}</td>
                  <td>{row.location}</td>
                  <td>{row.enrolled}/{row.capacity || "—"}</td>
                  <td>
                    <select value={row.status} onChange={(e) => changeStatus(row, e.target.value)} style={{ border: "1px solid var(--line)", borderRadius: 8, padding: "4px 8px", fontSize: 12.5 }}>
                      {STATUS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td>
                    <a className="link-mini" style={{ cursor: "pointer" }} onClick={() => { setEditing({ ...row }); setMsg(""); setErr(""); }}>编辑</a>
                    <a className="link-mini" style={{ cursor: "pointer", color: "#C62828" }} onClick={() => remove(row)}>删除</a>
                  </td>
                </tr>
              ))}
              {list.length === 0 ? <tr><td colSpan={8}>暂无活动</td></tr> : null}
            </tbody>
          </table>
        </div>
      </div>

      {editing ? (
        <div className="panel">
          <div className="panel-head">
            <h2>{editing.id ? "编辑活动" : "新建活动"}</h2>
            <a style={{ cursor: "pointer" }} onClick={() => setEditing(null)}>收起</a>
          </div>
          <div className="form-grid">
            <div className="field full"><label>活动名称 <span className="req">*</span></label><input value={editing.title} onChange={(e) => set({ title: e.target.value })} /></div>
            <div className="field"><label>类型</label>
              <select value={editing.type} onChange={(e) => set({ type: e.target.value })}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
            </div>
            <div className="field"><label>时间</label><input value={editing.date} placeholder="2026.12.18" onChange={(e) => set({ date: e.target.value })} /></div>
            <div className="field"><label>地点</label><input value={editing.location} onChange={(e) => set({ location: e.target.value })} /></div>
            <div className="field"><label>名额</label><input type="number" value={editing.capacity} onChange={(e) => set({ capacity: Number(e.target.value) })} /></div>
            <div className="field"><label>已报名</label><input type="number" value={editing.enrolled} onChange={(e) => set({ enrolled: Number(e.target.value) })} /></div>
            <div className="field"><label>状态</label>
              <select value={editing.status} onChange={(e) => set({ status: e.target.value })}>{STATUS.map((s) => <option key={s}>{s}</option>)}</select>
            </div>
            <div className="field full"><label>活动介绍</label><textarea value={editing.description} onChange={(e) => set({ description: e.target.value })} /></div>
            <div className="field full"><label>封面</label>
              {editing.id ? (
                <CoverUploader id={editing.id} kind="event" value={editing.cover_url} onDone={(url) => { set({ cover_url: url }); load(); }} />
              ) : (
                <span className="form-hint">创建活动后可上传封面</span>
              )}
            </div>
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
