"use client";

import { useCallback, useEffect, useState } from "react";
import CoverUploader from "./CoverUploader";

type Row = {
  id: string;
  slug: string;
  title: string;
  category: string;
  teacher: string;
  price: number;
  enrolled: number;
  status: string;
  cover_url?: string | null;
};

export default function CoursesAdmin() {
  const [list, setList] = useState<Row[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    const r = await fetch("/api/courses");
    setList(await r.json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = async (row: Row) => {
    const next = row.status === "已上架" ? "已下架" : "已上架";
    setBusy(row.id);
    const r = await fetch(`/api/courses/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setBusy("");
    setMsg(r.ok ? `「${row.title}」已${next}` : "操作失败");
    load();
  };

  return (
    <div className="panel">
      <div className="admin-toolbar">
        <div className="left">
          <button className="chip is-active">全部课程</button>
          <button className="chip">公开课</button>
          <button className="chip">训练营</button>
          <button className="chip">认证班</button>
        </div>
        <div className="left">
          <label className="searchbar">
            <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" /></svg>
            <input type="text" placeholder="搜索课程名称" />
          </label>
          <a className="btn btn-gold btn-sm" href="#">新建课程</a>
        </div>
      </div>

      {msg ? <p className="form-hint" style={{ color: "#2E7D32", marginBottom: 12 }}>{msg}</p> : null}

      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>课程</th><th>分类</th><th>讲师</th><th>价格</th><th>报名</th><th>状态</th><th>操作</th></tr></thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.id}>
                <td>
                  <div className="cell-flex">
                    <CoverUploader id={c.id} kind="course" value={c.cover_url} onDone={load} compact />
                    <span className="t-strong">{c.title}</span>
                  </div>
                </td>
                <td>{c.category}</td>
                <td>{c.teacher}</td>
                <td>¥{Number(c.price).toLocaleString("zh-CN")}</td>
                <td>{c.enrolled || "—"}</td>
                <td><span className={"badge " + (c.status === "已上架" ? "badge-ok" : "badge-wait")}>{c.status}</span></td>
                <td>
                  <a className="link-mini" href={`/course/${c.slug}`}>预览</a>
                  <a className="link-mini" style={{ cursor: "pointer" }} onClick={() => busy !== c.id && toggle(c)}>
                    {busy === c.id ? "处理中…" : c.status === "已上架" ? "下架" : "上架"}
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
