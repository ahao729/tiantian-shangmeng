"use client";

import { useCallback, useEffect, useState } from "react";
import CoverUploader from "./CoverUploader";

type Row = {
  id: string;
  slug: string;
  title: string;
  category: string;
  date: string;
  status: string;
  cover_url?: string | null;
};

export default function NewsAdmin() {
  const [list, setList] = useState<Row[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    const r = await fetch("/api/news");
    setList(await r.json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = async (row: Row) => {
    const next = row.status === "已发布" ? "草稿" : "已发布";
    setBusy(row.id);
    const r = await fetch(`/api/articles/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setBusy("");
    setMsg(r.ok ? `「${row.title}」已${next === "已发布" ? "发布" : "下线为草稿"}` : "操作失败");
    load();
  };

  return (
    <div className="panel">
      <div className="admin-toolbar">
        <div className="left">
          <button className="chip is-active">全部</button>
          <button className="chip">平台活动</button>
          <button className="chip">课程预告</button>
          <button className="chip">创始人观点</button>
          <button className="chip">行业观察</button>
        </div>
        <div className="left">
          <label className="searchbar">
            <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" /></svg>
            <input type="text" placeholder="搜索文章标题" />
          </label>
          <a className="btn btn-gold btn-sm" href="#">新建文章</a>
        </div>
      </div>

      {msg ? <p className="form-hint" style={{ color: "#2E7D32", marginBottom: 12 }}>{msg}</p> : null}

      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>封面</th><th>标题</th><th>分类</th><th>发布时间</th><th>状态</th><th>操作</th></tr></thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.id}>
                <td><CoverUploader id={a.id} kind="news" value={a.cover_url} onDone={load} compact /></td>
                <td className="t-strong">{a.title}</td>
                <td>{a.category}</td>
                <td>{a.date}</td>
                <td><span className={"badge " + (a.status === "已发布" ? "badge-ok" : "badge-wait")}>{a.status}</span></td>
                <td>
                  <a className="link-mini" href={`/news/${a.slug}`}>预览</a>
                  <a className="link-mini" style={{ cursor: "pointer" }} onClick={() => busy !== a.id && toggle(a)}>
                    {busy === a.id ? "处理中…" : a.status === "已发布" ? "下线" : "发布"}
                  </a>
                </td>
              </tr>
            ))}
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
