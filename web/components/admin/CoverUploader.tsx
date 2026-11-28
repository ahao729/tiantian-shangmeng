"use client";

import { useRef, useState } from "react";

export default function CoverUploader({
  id,
  kind,
  value,
  onDone,
  compact = false,
}: {
  id: string;
  kind: "course" | "news" | "event";
  value?: string | null;
  onDone: (url: string) => void;
  compact?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const ref = useRef<HTMLInputElement>(null);

  const upload = async (file: File) => {
    setBusy(true);
    setErr("");
    const fd = new FormData();
    fd.append("file", file);
    const r = await fetch("/api/upload", { method: "POST", body: fd });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      setBusy(false);
      setErr(d.error || "上传失败");
      return;
    }
    const patchUrl = kind === "course" ? `/api/courses/${id}` : kind === "news" ? `/api/articles/${id}` : `/api/events/${id}`;
    const p = await fetch(patchUrl, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cover_url: d.url }),
    });
    setBusy(false);
    if (!p.ok) {
      setErr("保存封面失败");
      return;
    }
    onDone(d.url);
  };

  return (
    <div className={compact ? "upload-compact" : "upload"}>
      <div
        className={"upload-box" + (compact ? " sm" : "")}
        role="button"
        tabIndex={0}
        onClick={() => ref.current?.click()}
        style={
          value
            ? { backgroundImage: `url(${value})`, backgroundSize: "cover", backgroundPosition: "center", color: "transparent", borderStyle: "solid" }
            : undefined
        }
      >
        {value ? "" : busy ? "上传中…" : "上传"}
      </div>
      <input
        ref={ref}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) upload(f);
          e.target.value = "";
        }}
      />
      {!compact ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ fontSize: 11.5, color: "#8A8A8A" }}>JPG / PNG / WebP，≤ 2MB</span>
          {err ? <span style={{ fontSize: 11.5, color: "#C62828" }}>{err}</span> : null}
        </div>
      ) : null}
      {compact && err ? <span style={{ fontSize: 11, color: "#C62828" }}>{err}</span> : null}
    </div>
  );
}
