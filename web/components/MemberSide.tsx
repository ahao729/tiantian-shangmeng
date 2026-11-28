"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import LogoutButton from "@/components/LogoutButton";

const ITEMS = [
  { id: "overview", label: "概览", icon: "grid" },
  { id: "courses", label: "我的课程", icon: "book" },
  { id: "orders", label: "我的订单", icon: "receipt" },
  { id: "renew", label: "会员续费", icon: "shield" },
  { id: "events", label: "我的活动", icon: "calendar" },
  { id: "connections", label: "我的对接", icon: "link" },
  { id: "profile", label: "企业资料", icon: "building" },
  { id: "security", label: "账号安全", icon: "key" },
];

export default function MemberSide({
  name,
  levelLabel,
  status,
}: {
  name: string;
  levelLabel: string;
  status: string;
}) {
  const [active, setActive] = useState("overview");

  useEffect(() => {
    const onScroll = () => {
      let cur = "overview";
      for (const it of ITEMS) {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top <= 160) cur = it.id;
      }
      setActive(cur);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <aside className="side-nav">
      <div className="side-user">
        <span className="av">{(name || "会").slice(0, 1)}</span>
        <div><b>{name}</b><span>{levelLabel} · {status}</span></div>
      </div>
      {ITEMS.map((it) => (
        <a
          key={it.id}
          href={`#${it.id}`}
          className={active === it.id ? "is-active" : undefined}
          onClick={() => setActive(it.id)}
        >
          <Icon name={it.icon} />
          {it.label}
        </a>
      ))}
      <div style={{ padding: "12px 12px 4px", borderTop: "1px solid var(--line)", marginTop: 8 }}>
        <LogoutButton className="link-mini" />
      </div>
    </aside>
  );
}
