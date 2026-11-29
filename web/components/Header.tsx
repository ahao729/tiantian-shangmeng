"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV = [
  { href: "/", label: "首页" },
  { href: "/wanqi", label: "万企汇" },
  { href: "/baitui", label: "百推书院" },
  { href: "/service", label: "企业服务" },
  { href: "/founder", label: "创始人" },
  { href: "/news", label: "资讯" },
  { href: "#contact", label: "联系我们" },
];

export default function Header({ user = false }: { user?: boolean }) {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);

  const active = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.startsWith("#")) return false;
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="天天商盟首页">
          <img className="brand-seal" src="/images/logo-seal.png" alt="天天商盟" width={44} height={44} />
          <span className="brand-text">
            <strong>天天商盟</strong>
            <small>Tiantian Business Alliance</small>
          </span>
        </Link>

        <nav className={"nav" + (open ? " open" : "")} aria-label="主导航">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={active(item.href) ? "active" : undefined}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          {open ? (
            <div className={"nav-auth" + (user ? " single" : "")}>
              {user ? (
                <Link className="btn btn-gold" href="/member" onClick={() => setOpen(false)}>会员中心</Link>
              ) : (
                <>
                  <Link className="btn btn-outline-dark" href="/login" onClick={() => setOpen(false)}>登录</Link>
                  <Link className="btn btn-gold" href="/login" onClick={() => setOpen(false)}>注册</Link>
                </>
              )}
            </div>
          ) : null}
        </nav>

        {user ? (
          <div className="header-actions">
            <Link className="user-chip" href="/member">
              <span className="av">邢</span>会员中心
            </Link>
          </div>
        ) : (
          <div className="header-actions">
            <Link className="link" href="/login">登录</Link>
            <Link className="btn btn-outline-dark btn-sm" href="/login">注册</Link>
            <a className="btn btn-gold btn-sm" href="#join">加入商盟</a>
          </div>
        )}

        <button
          className="nav-toggle"
          aria-label="展开菜单"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "✕" : "☰"}
        </button>
      </div>
    </header>
  );
}
