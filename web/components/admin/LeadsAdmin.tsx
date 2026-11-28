"use client";

import { useCallback, useEffect, useState } from "react";

type Row = {
  id: string;
  company: string;
  contact: string;
  phone: string;
  need: string;
  message: string;
  status: string;
  created_at: string;
  note?: string | null;
};

const TABS = ["全部", "待跟进", "跟进中", "已签约", "已流失"];
const STATUS = ["待跟进", "跟进中", "已签约", "已流失"];
const statusCls: Record<string, string> = { 待跟进: "badge-wait", 跟进中: "badge-info", 已签约: "badge-ok", 已流失: "badge-gray" };

export default function LeadsAdmin() {
  const [tab, setTab] = useState("全部");
  const [list, setList] = useState<Row[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    const r = await fetch("/api/leads");
    if (r.ok) setList(await r.json());
  }, []);

  useEffect(() => { load(); }, [load]);

  const patch = async (row: Row, body: Record<string, unknown>, tip: string) => {
    setBusy(row.id);
    const r = await fetch(`/api/leads/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setBusy("");
    if (r.ok) { setMsg(tip); load(); } else setMsg("保存失败");
  };

  const filtered = tab === "全部" ? list : list.filter((l) => l.status === tab);
  const counts = Object.fromEntries(TABS.map((t) => [t, t === "全部" ? list.length : list.filter((l) => l.status === t).length]));

  return (
    <div className="panel">
      <div className="admin-toolbar">
        <div className="left">
          {TABS.map((t) => (
            <button key={t} className={"chip" + (t === tab ? " is-active" : "")} onClick={() => setTab(t)}>
              {t} ({counts[t]})
            </button>
          ))}
        </div>
        <div className="left"><span className="form-hint">来自官网表单与公众号的咨询</span></div>
      </div>

      {msg ? <p className="form-hint" style={{ color: "#2E7D32", marginBottom: 12 }}>{msg}</p> : null}

      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>企业 / 需求</th><th>联系人</th><th>电话</th><th>来源时间</th><th>状态</th><th>跟进备注</th></tr></thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={row.id}>
                <td>
                  <div className="t-strong">{row.company}</div>
                  <div style={{ fontSize: 11.5, color: "#8A8A8A" }}>{row.need}{row.message ? ` · ${row.message}` : ""}</div>
                </td>
                <td>{row.contact}</td>
                <td>{row.phone}</td>
                <td style={{ fontSize: 12 }}>{new Date(row.created_at).toLocaleString("zh-CN")}</td>
                <td>
                  <select
                    value={row.status}
                    disabled={busy === row.id}
                    onChange={(e) => patch(row, { status: e.target.value }, `「${row.company}」已改为${e.target.value}`)}
                    style={{ border: "1px solid var(--line)", borderRadius: 8, padding: "4px 8px", fontSize: 12.5 }}
                  >
                    {STATUS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
                <td>
                  <input
                    defaultValue={row.note ?? ""}
                    placeholder="添加跟进备注"
                    onBlur={(e) => {
                      const v = e.target.value;
                      if (v !== (row.note ?? "")) patch(row, { note: v }, "备注已保存");
                    }}
                    style={{ width: 160, border: "1px solid var(--line)", borderRadius: 8, padding: "5px 9px", fontSize: 12.5 }}
                  />
                </td>
              </tr>
            ))}
            {filtered.length === 0 ? <tr><td colSpan={6}>暂无线索</td></tr> : null}
          </tbody>
        </table>
      </div>

      <div className="pager right">
        <span className="disabled">上一页</span>
        <a className="is-active" href="#">1</a>
        <a href="#">下一页</a>
      </div>
    </div>
  );
}
