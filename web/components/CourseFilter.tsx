"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { yuan, type Course } from "@/lib/data";

const CATS = ["全部课程", "公开课", "训练营", "认证班"];

export default function CourseFilter() {
  const [cat, setCat] = useState("全部课程");
  const [list, setList] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetch(`/api/courses?category=${encodeURIComponent(cat)}`)
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        setList(d);
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [cat]);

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
      </div>

      <div className="course-grid">
        {loading ? (
          <p className="note">加载中…</p>
        ) : (
          list.map((c) => (
            <article className="course-card" key={c.slug}>
              <div
                className={"course-cover" + (c.cover > 1 ? " c" + c.cover : "")}
                style={c.cover_url ? { backgroundImage: `url(${c.cover_url})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
              >
                <span className="tag">{c.category}</span>
              </div>
              <div className="course-body">
                <h3><Link href={`/course/${c.slug}`}>{c.title}</Link></h3>
                <div className="course-meta">
                  <span>{c.teacher}</span>
                  <span>{c.duration}</span>
                  <span>{c.location}</span>
                </div>
              </div>
              <div className="course-foot">
                <div className="price">{yuan(c.price)}<small>/人</small></div>
                <Link className="btn btn-gold btn-sm" href={`/course/${c.slug}`}>报名</Link>
              </div>
            </article>
          ))
        )}
      </div>
    </>
  );
}
