"use client";

import { useEffect, useState } from "react";
import { Arrow } from "@/components/icons";
import { LEVEL_LABEL, type Member } from "@/lib/data";

const INDUSTRIES = ["全部行业", "智能制造", "连锁零售", "教育培训", "大健康", "品牌营销"];

export default function MemberDirectory() {
  const [list, setList] = useState<Member[]>([]);
  const [industry, setIndustry] = useState("全部行业");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetch(`/api/members?industry=${encodeURIComponent(industry)}&q=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        setList(d);
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [industry, q]);

  return (
    <>
      <div className="toolbar">
        <div className="chips">
          {INDUSTRIES.map((ind) => (
            <button
              key={ind}
              className={"chip" + (ind === industry ? " is-active" : "")}
              onClick={() => setIndustry(ind)}
            >
              {ind}
            </button>
          ))}
        </div>
        <label className="searchbar">
          <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" /></svg>
          <input
            type="text"
            placeholder="搜索企业名称 / 主营"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
      </div>

      <div className="member-grid">
        {loading ? (
          <p className="note">加载中…</p>
        ) : list.length === 0 ? (
          <p className="note">没有找到匹配的会员企业。</p>
        ) : (
          list.map((m) => (
            <article className="member-card" key={m.id}>
              <div className="member-top">
                <div className="member-logo">{m.short}</div>
                <div>
                  <div className="member-name">{m.name}</div>
                  <div className="member-ind">{m.industry} · {m.city}</div>
                </div>
              </div>
              <p className="member-desc">{m.desc}</p>
              <div className="member-foot">
                <span className={"level level-" + m.level}>{LEVEL_LABEL[m.level]}</span>
                <a className="btn-link" href="#">查看详情 <Arrow /></a>
              </div>
            </article>
          ))
        )}
      </div>
    </>
  );
}
