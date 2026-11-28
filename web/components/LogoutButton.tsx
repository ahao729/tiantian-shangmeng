"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LogoutButton({ className = "link" }: { className?: string }) {
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  return (
    <a
      className={className}
      style={{ cursor: "pointer" }}
      onClick={async () => {
        if (busy) return;
        setBusy(true);
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/");
        router.refresh();
      }}
    >
      {busy ? "退出中…" : "退出"}
    </a>
  );
}
