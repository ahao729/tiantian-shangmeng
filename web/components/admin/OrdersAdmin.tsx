"use client";

import { useCallback, useEffect, useState } from "react";

type Row = {
  id: string;
  user_id: string;
  user_name?: string;
  user_phone?: string;
  type: string;
  ref: string;
  title: string;
  amount: number;
  status: string;
  created_at: string;
};

const TABS = ["全部", "待支付", "已支付", "已取消", "已退款"];
const statusCls: Record<string, string> = {
  已支付: "badge-ok",
  待支付: "badge-wait",
  已取消: "badge-gray",
  已退款: "badge-info",
};
const TYPE_LABEL: Record<string, string> = { course: "课程报名", membership: "会员续费" };

export default function OrdersAdmin() {
  const [tab, setTab] = useState("全部");
  const [list, setList] = useState<Row[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    const r = await fetch(`/api/orders?all=1&status=${encodeURIComponent(tab)}`);
    setList(await r.json());
  }, [tab]);

  useEffect(() => {
    load();
  }, [load]);

  const refund = async (o: Row) => {
    if (!window.confirm(`确认对订单 ${o.id} 退款 ¥${o.amount}？`)) return;
    setBusy(o.id);
    const r = await fetch(`/api/orders/${o.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "refund" }),
    });
    const d = await r.json().catch(() => ({}));
    setBusy("");
    setMsg(r.ok ? `订单 ${o.id} 已退款` : d.error || "退款失败");
    load();
  };

  const total = list.filter((o) => o.status === "已支付").reduce((s, o) => s + Number(o.amount), 0);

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
          <span className="form-hint">本页已支付合计 ¥{total.toLocaleString("zh-CN")}</span>
        </div>
      </div>

      {msg ? <p className="form-hint" style={{ color: "#2E7D32", marginBottom: 12 }}>{msg}</p> : null}

      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>订单号</th><th>会员</th><th>类型</th><th>内容</th><th>金额</th><th>状态</th><th>下单时间</th><th>操作</th></tr></thead>
          <tbody>
            {list.map((o) => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>
                  <div className="t-strong">{o.user_name || "—"}</div>
                  <div style={{ fontSize: 11.5, color: "#8A8A8A" }}>{o.user_phone || ""}</div>
                </td>
                <td>{TYPE_LABEL[o.type] ?? o.type}</td>
                <td>{o.title}</td>
                <td className="t-strong">¥{Number(o.amount).toLocaleString("zh-CN")}</td>
                <td><span className={"badge " + (statusCls[o.status] ?? "badge-gray")}>{o.status}</span></td>
                <td>{new Date(o.created_at).toLocaleString("zh-CN")}</td>
                <td>
                  {o.status === "已支付" ? (
                    <a className="link-mini" style={{ cursor: "pointer", color: "#C62828" }} onClick={() => busy !== o.id && refund(o)}>
                      {busy === o.id ? "处理中…" : "退款"}
                    </a>
                  ) : (
                    <span style={{ color: "#C4C8D0" }}>—</span>
                  )}
                </td>
              </tr>
            ))}
            {list.length === 0 ? <tr><td colSpan={8}>暂无订单</td></tr> : null}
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
