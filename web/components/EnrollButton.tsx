"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function EnrollButton({
  slug,
  label = "立即报名",
  className = "btn btn-gold",
}: {
  slug: string;
  label?: string;
  className?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const router = useRouter();

  const go = async () => {
    setBusy(true);
    setErr("");
    const r = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "course", ref: slug }),
    });
    if (r.status === 401) {
      router.push(`/login?next=/course/${slug}`);
      return;
    }
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) {
      setErr(d.error || "操作失败");
      return;
    }
    router.push(`/checkout/${d.id}`);
  };

  return (
    <>
      <button type="button" className={className} onClick={go} disabled={busy}>
        {busy ? "创建订单…" : label}
      </button>
      {err ? <p className="form-hint" style={{ color: "#C62828", marginTop: 8 }}>{err}</p> : null}
    </>
  );
}
