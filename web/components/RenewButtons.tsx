"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PLANS } from "@/lib/plans";

export default function RenewButtons() {
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const router = useRouter();

  const go = async (planId: string) => {
    setBusy(planId);
    setErr("");
    const r = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "membership", ref: planId }),
    });
    if (r.status === 401) {
      router.push("/login?next=/member");
      return;
    }
    const d = await r.json().catch(() => ({}));
    setBusy("");
    if (!r.ok) {
      setErr(d.error || "操作失败");
      return;
    }
    router.push(`/checkout/${d.id}`);
  };

  return (
    <>
      <div className="renew-grid">
        {PLANS.map((p) => (
          <div className="renew-card" key={p.id}>
            <div className="renew-top">
              <b>{p.name}</b>
              <span className="price">¥{p.price.toLocaleString("zh-CN")}<small>/年</small></span>
            </div>
            <ul>
              {p.perks.map((k) => <li key={k}>{k}</li>)}
            </ul>
            <button className="btn btn-gold btn-sm" type="button" onClick={() => go(p.id)} disabled={!!busy}>
              {busy === p.id ? "创建订单…" : "续费 / 升级"}
            </button>
          </div>
        ))}
      </div>
      {err ? <p className="form-hint" style={{ color: "#C62828", marginTop: 12 }}>{err}</p> : null}
    </>
  );
}
