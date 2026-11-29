"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";

const GROUPS = [
  {
    title: "运营",
    items: [
      { href: "/admin", label: "数据看板", icon: "grid" },
      { href: "/admin/members", label: "会员管理", icon: "person" },
      { href: "/admin/applications", label: "入会申请", icon: "cert" },
      { href: "/admin/orders", label: "订单管理", icon: "receipt" },
    ],
  },
  {
    title: "内容",
    items: [
      { href: "/admin/courses", label: "课程管理", icon: "book" },
      { href: "/admin/news", label: "资讯管理", icon: "receipt" },
      { href: "/admin/events", label: "活动管理", icon: "calendar" },
    ],
  },
  { title: "线索", items: [{ href: "/admin/leads", label: "咨询线索", icon: "link" }] },
  { title: "系统", items: [{ href: "/admin/settings", label: "系统设置", icon: "target" }] },
];

export default function AdminSide() {
  const pathname = usePathname() || "/admin";
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(href + "/"));

  return (
    <aside className="admin-side">
      <div className="admin-brand">
        <img className="brand-seal" src="/images/logo-seal.png" alt="天天商盟" width={32} height={32} />
        <div><b>天天商盟</b><small>ADMIN CONSOLE</small></div>
      </div>
      {GROUPS.map((g) => (
        <div key={g.title}>
          <div className="group">{g.title}</div>
          {g.items.map((it) => (
            <Link key={it.label} href={it.href} className={isActive(it.href) ? "is-active" : undefined}>
              <Icon name={it.icon} />
              {it.label}
            </Link>
          ))}
        </div>
      ))}
    </aside>
  );
}
