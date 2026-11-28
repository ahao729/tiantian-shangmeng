"use client";

import { useEffect, useRef, useState } from "react";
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
  // 点击后短暂锁定，避免平滑滚动过程中的中间状态让高亮乱跳
  const lockUntil = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      if (Date.now() < lockUntil.current) return;

      const doc = document.documentElement;
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) {
        setActive(ITEMS[ITEMS.length - 1].id);
        return;
      }

      let cur = ITEMS[0].id;
      for (const it of ITEMS) {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top <= 170) cur = it.id;
      }
      setActive(cur);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setActive(id);
    lockUntil.current = Date.now() + 900;
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);

    // 窄屏横向标签条：把当前项滚到可视区域中央，避免选中的项在屏幕外
    const nav = document.querySelector<HTMLElement>(".side-nav");
    const el = nav?.querySelector<HTMLElement>(`a[href="#${id}"]`);
    if (nav && el && nav.scrollWidth > nav.clientWidth) {
      nav.scrollTo({ left: el.offsetLeft - (nav.clientWidth - el.clientWidth) / 2, behavior: "smooth" });
    }
  };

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
          onClick={go(it.id)}
        >
          <Icon name={it.icon} />
          {it.label}
        </a>
      ))}
      <div className="side-foot">
        <LogoutButton className="link-mini" />
      </div>
    </aside>
  );
}
