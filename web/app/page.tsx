import Link from "next/link";
import SiteShell from "@/components/SiteShell";
import SectionHead from "@/components/SectionHead";
import Cta from "@/components/Cta";
import Icon from "@/components/Icon";
import { Arrow } from "@/components/icons";
import { heroStats, pillars, values, cases, articles } from "@/lib/data";

const valueIcons = ["link", "cap", "users", "bolt", "shield", "target"];
const pillarIcons: Record<string, string> = { wanqi: "network", baitui: "book", service: "building" };

export default function HomePage() {
  return (
    <SiteShell>
      {/* Hero */}
      <section className="hero">
        <div className="hero-lines" aria-hidden="true"><span /><span /><span /></div>
        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="eyebrow"><span className="dot" />天天商盟 · 企业家资源与成长平台</p>
            <h1 className="hero-title">心向商海<br /><em>行稳致远</em></h1>
            <p className="hero-sub">
              汇聚万企 · 结盟共赢 · 赋能成长。<br />
              以名师智慧与商协会生态，为企业家搭建「学、连、长」的成长平台。
            </p>
            <div className="hero-actions">
              <a className="btn btn-gold" href="#join">加入商盟 <Arrow /></a>
              <Link className="btn btn-outline" href="/baitui">了解百推书院</Link>
            </div>
            <ul className="hero-stats">
              {heroStats.map((s) => (
                <li key={s.label}>
                  <b>{s.num}<sup>{s.suffix}</sup></b>
                  <span>{s.label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="hero-figure">
            <div className="hero-glow" aria-hidden="true" />
            <figure className="portrait-frame">
              <img src="/images/founder-hero.jpg" alt="天天商盟创始人 邢昊天" />
            </figure>
            <div className="badge-float">
              <b><i>·</i>全国百强讲师</b>
              <small>百推书院院长 · 国际认证心理咨询师</small>
            </div>
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="section pillars" id="pillars">
        <div className="container">
          <SectionHead kicker="三大平台板块" title="一个平台，三种增长力量" desc="资源、认知、落地——从连接到成长，从方法到结果。" />
          <div className="pillar-grid">
            {pillars.map((p) => (
              <article className="pillar-card" key={p.id}>
                <span className="pillar-no">{p.no}</span>
                <div className="pillar-icon"><Icon name={pillarIcons[p.id]} /></div>
                <h3>{p.title}</h3>
                <p className="pillar-en">{p.en}</p>
                <p>{p.desc}</p>
                <ul className="pillar-feats">
                  {p.feats.map((f) => (
                    <li key={f}><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5" /></svg>{f}</li>
                  ))}
                </ul>
                <Link className="btn-link" href={p.href}>了解{p.title} <Arrow /></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Founder */}
      <section className="section founder" id="founder">
        <div className="container founder-inner">
          <div className="founder-media">
            <div className="avatar-ring">
              <img src="/images/founder-avatar.jpg?v=4" alt="邢昊天 邢总" />
            </div>
          </div>
          <div className="founder-copy">
            <p className="kicker">创始人 · 邢昊天</p>
            <h2 className="founder-name">邢昊天<span>邢总</span></h2>
            <p className="founder-role">《天天商盟》平台创始人 · 万企汇董事长 · 百推书院院长</p>
            <p className="founder-quote">「心向商海，行稳致远。」</p>
            <p className="founder-desc">
              全国百强讲师、国际认证心理咨询师、企业培训师，五百强企业商学院搭建者。他长期深耕企业培训与商协会生态，集名师智慧与产业资源于一身，致力于让每一家企业都能在商海中走得更稳、更远。
            </p>
            <ul className="title-list">
              <li>《天天商盟》平台创始人</li>
              <li>万企汇董事长</li>
              <li>百推书院院长</li>
              <li>全国百强讲师 · 企业培训师</li>
              <li>国际认证心理咨询师</li>
              <li>五百强企业商学院搭建者</li>
              <li className="wide">在多家商协会任职 · 拥有众多企业及社会资源</li>
            </ul>
            <Link className="btn btn-gold" href="/founder">认识邢老师 <Arrow /></Link>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section value" id="value">
        <div className="container">
          <SectionHead kicker="为什么选择我们" title="六大核心价值，让成长更有确定性" desc="从资源到方法，从圈层到落地，构建企业增长的完整闭环。" />
          <div className="value-grid">
            {values.map((v, i) => (
              <article className="value-card" key={v.title}>
                <div className="value-ico"><Icon name={valueIcons[i]} /></div>
                <h3>{v.title}</h3>
                <p>{v.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Cases */}
      <section className="section cases" id="cases">
        <div className="container">
          <SectionHead kicker="会员风采" title="他们的生意，在这里连上了" desc="真实的连接、真实的成长，让平台价值看得见。" />
          <div className="case-grid">
            {cases.map((c) => (
              <article className="case-card" key={c.company}>
                <div className="case-top">
                  <div className="case-logo">{c.logo}</div>
                  <div>
                    <h3>{c.company}</h3>
                    <span className="case-tag">{c.tag}</span>
                  </div>
                </div>
                <div className="case-body"><p>{c.desc}</p></div>
                <div className="case-metric"><b>{c.metric}</b><span>{c.metricLabel}</span></div>
                <div className="case-foot"><a className="btn-link" href="#">查看案例 <Arrow /></a></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* News */}
      <section className="section news" id="news">
        <div className="container">
          <div className="news-head">
            <div>
              <p className="kicker">平台资讯</p>
              <h2 className="section-title">最新动态</h2>
            </div>
            <Link className="btn-link" href="/news">查看全部 <Arrow /></Link>
          </div>
          <div className="news-grid">
            {articles.slice(0, 3).map((a) => (
              <article className="news-card" key={a.slug}>
                <div className="news-meta"><span className="news-cat">{a.category}</span><span className="news-date">{a.date}</span></div>
                <h3><Link href={`/news/${a.slug}`}>{a.title}</Link></h3>
                <p>{a.excerpt}</p>
                <Link className="btn-link" href={`/news/${a.slug}`}>阅读全文 <Arrow /></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Cta
        title={<>加入天天商盟，<em>与万千企业同行</em></>}
        sub="资源、方法、圈层一步到位，让生意走得更稳、更远。"
        primary={{ label: "申请加入商盟", href: "/wanqi" }}
        secondary={{ label: "预约咨询", href: "#contact" }}
      />
    </SiteShell>
  );
}
