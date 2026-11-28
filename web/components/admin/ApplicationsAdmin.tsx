"use client";

import { useCallback, useEffect, useState } from "react";

type Row = {
  id: string;
  company: string;
  industry: string;
  level: number;
  contact: string;
  phone: string;
  submitted: string;
  status: string;
};

const TABS = ["待审核", "已通过", "已驳回"];
const LEVELS = ["普通会员", "理事单位", "副会长单位"];

export default function ApplicationsAdmin() {
  const [tab, setTab] = useState("待审核");
  const [list, setList] = useState<Row[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    const r = await fetch(`/api/applications?status=${encodeURIComponent(tab)}`);
    setList(await r.json());
  }, [tab]);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (row: Row, status: string) => {
    setBusy(row.id);
    const r = await fetch(`/api/applications/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setBusy("");
    if (r.ok) {
      setMsg(status === "已通过" ? `已通过「${row.company}」，并自动加入会员名录` : `已驳回「${row.company}」`);
      load();
    } else {
      setMsg("操作失败");
    }
  };

  return (
    <div className="panel">
      <div className="admin-toolbar">
        <div className="left">
          {TABS.map((t) => (
            <button key={t} className={"chip" + (t === tab ? " is-active" : "")} onClick={() => { setTab(t); setMsg(""); }}>
              {t}
            </button>
          ))}
        </div>
        <div className="left">
          <label className="searchbar">
            <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" /></svg>
            <input type="text" placeholder="搜索企业名称" />
          </label>
        </div>
      </div>

      {msg ? <p className="form-hint" style={{ color: "#2E7D32", marginBottom: 12 }}>{msg}</p> : null}

      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>企业名称</th><th>行业</th><th>申请等级</th><th>联系人</th><th>提交时间</th><th>操作</th></tr></thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.id}>
                <td className="t-strong">{a.company}</td>
                <td>{a.industry}</td>
                <td>{LEVELS[a.level - 1]}</td>
                <td>{a.contact}</td>
                <td>{a.submitted}</td>
                <td>
                  {a.status === "待审核" ? (
                    <>
                      <a className="link-mini" style={{ cursor: "pointer" }} onClick={() => busy !== a.id && act(a, "已通过")}>
                        {busy === a.id ? "处理中…" : "通过"}
                      </a>
                      <a className="link-mini" style={{ cursor: "pointer", color: "#C62828" }} onClick={() => busy !== a.id && act(a, "已驳回")}>
                        驳回
                      </a>
                    </>
                  ) : (
                    <span className={"badge " + (a.status === "已通过" ? "badge-ok" : "badge-gray")}>{a.status}</span>
                  )}
                </td>
              </tr>
            ))}
            {list.length === 0 ? <tr><td colSpan={6}>暂无数据</td></tr> : null}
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
