"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function PayPanel({
  orderId,
  amount,
  status,
}: {
  orderId: string;
  amount: number;
  status: string;
}) {
  const [state, setState] = useState(status);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const router = useRouter();

  const act = async (action: "pay" | "cancel") => {
    setBusy(action);
    setErr("");
    const r = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const d = await r.json().catch(() => ({}));
    setBusy("");
    if (!r.ok) {
      setErr(d.error || "操作失败");
      return;
    }
    setState(action === "pay" ? "已支付" : "已取消");
    router.refresh();
  };

  if (state === "已支付") {
    return (
      <div className="form-success" style={{ marginTop: 20 }}>
        <b>支付成功</b>
        <p>订单已完成，课程报名或会员权益已生效。</p>
        <div className="form-foot" style={{ justifyContent: "center" }}>
          <Link className="btn btn-gold" href="/member">去会员中心</Link>
          <Link className="btn btn-outline-dark" href="/baitui">继续选课</Link>
        </div>
      </div>
    );
  }

  if (state === "已取消") {
    return (
      <div className="form-success" style={{ marginTop: 20 }}>
        <b>订单已取消</b>
        <p>你可以重新下单。</p>
        <Link className="btn btn-outline-dark" href="/baitui">返回课程</Link>
      </div>
    );
  }

  if (state === "已退款") {
    return (
      <div className="form-success" style={{ marginTop: 20 }}>
        <b>订单已退款</b>
        <p>如有疑问请联系平台客服。</p>
      </div>
    );
  }

  return (
    <>
      <div className="form-foot" style={{ marginTop: 22 }}>
        <button className="btn btn-gold" type="button" onClick={() => act("pay")} disabled={!!busy}>
          {busy === "pay" ? "支付中…" : `模拟支付 ¥${amount.toLocaleString("zh-CN")}`}
        </button>
        <button className="btn btn-outline-dark" type="button" onClick={() => act("cancel")} disabled={!!busy}>
          {busy === "cancel" ? "取消中…" : "取消订单"}
        </button>
      </div>
      {err ? <p className="form-hint" style={{ color: "#C62828", marginTop: 10 }}>{err}</p> : null}
      <p className="form-hint" style={{ marginTop: 14, textAlign: "center" }}>
        当前为演示环境，点击「模拟支付」即完成支付并触发后续动作（报名 / 会员续期）。
      </p>
    </>
  );
}
