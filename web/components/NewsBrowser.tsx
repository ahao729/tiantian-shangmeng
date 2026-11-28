"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Arrow } from "@/components/icons";

type Item = {
  slug: string;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  featured?: boolean;
  cover_url?: string | null;
};

const CATS = ["全部", "平台活动", "课程预告", "创始人观点", "行业观察"];

export default function NewsBrowser() {
  const [cat, setCat] = useState("全部");
  const [q, setQ] = useState("");
  const [list, setList] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetch(`/api/news?category=${encodeURIComponent(cat)}&q=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        setList(d);
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [cat, q]);

  const showFeatured = cat === "全部" && q.trim() === "";
  const featured = showFeatured ? list.find((a) => a.featured) : undefined;
  const grid = featured ? list.filter((a) => a.slug !== featured.slug) : list;

  return (
    <>
      <div className="toolbar">
        <div className="chips">
          {CATS.map((c) => (
            <button key={c} className={"chip" + (c === cat ? " is-active" : "")} onClick={() => setCat(c)}>
              {c}
            </button>
          ))}
        </div>
        <label className="searchbar">
          <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" /></svg>
          <input type="text" placeholder="搜索文章标题" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>

      {featured ? (
        <article className="featured">
          <div
            className="featured-media"
            style={featured.cover_url ? { backgroundImage: `url(${featured.cover_url})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
          >
            <span className="tag">置顶 · {featured.category}</span>
            <span className="big">EVENT</span>
          </div>
          <div className="featured-body">
            <div className="news-meta">
              <span className="news-cat">{featured.category}</span>
              <span className="news-date">{featured.date}</span>
            </div>
            <h2><Link href={`/news/${featured.slug}`}>{featured.title}</Link></h2>
            <p>{featured.excerpt}</p>
            <Link className="btn-link" href={`/news/${featured.slug}`}>阅读全文 <Arrow /></Link>
          </div>
        </article>
      ) : null}

      <div className="news-grid">
        {loading ? (
          <p className="note">加载中…</p>
        ) : grid.length === 0 ? (
          <p className="note">没有找到匹配的文章。</p>
        ) : (
          grid.map((a) => (
            <article className="news-card" key={a.slug}>
              <div className="news-meta"><span className="news-cat">{a.category}</span><span className="news-date">{a.date}</span></div>
              <h3><Link href={`/news/${a.slug}`}>{a.title}</Link></h3>
              <p>{a.excerpt}</p>
              <Link className="btn-link" href={`/news/${a.slug}`}>阅读全文 <Arrow /></Link>
            </article>
          ))
        )}
      </div>

      <div className="pager">
        <span className="disabled">上一页</span>
        <a className="is-active" href="#">1</a>
        <a href="#">2</a>
        <a href="#">3</a>
        <span className="dots">…</span>
        <a href="#">下一页</a>
      </div>
    </>
  );
}
