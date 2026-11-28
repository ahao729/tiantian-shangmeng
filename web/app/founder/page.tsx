import Link from "next/link";
import SiteShell from "@/components/SiteShell";
import SectionHead from "@/components/SectionHead";
import Cta from "@/components/Cta";
import Crumbs from "@/components/Crumbs";
import Icon from "@/components/Icon";
import { Arrow } from "@/components/icons";
import { founderTitles, expertise, credentials, courses, yuan } from "@/lib/data";

export const metadata = { title: "创始人 邢昊天 | 天天商盟" };

const expertIcons: Record<string, string> = { 企业战略: "target", 组织与人才: "users", 商协会运营: "network", 心理赋能: "heart" };
const credIcons: Record<string, string> = { award: "award", cert: "cert", cap: "cap", building: "building", link: "link", globe: "globe" };

export default function FounderPage() {
  const founderCourses = courses.filter((c) => c.teacher === "邢昊天").slice(0, 3);

  return (
    <SiteShell>
      <section className="page-hero">
        <div className="container">
          <div className="page-hero-inner split">
            <div className="page-hero-media">
              <figure className="portrait-frame" style={{ width: "min(100%,380px)" }}>
                <img src="/images/founder-hero.jpg" alt="邢昊天 邢总" />
              </figure>
            </div>
            <div>
              <Crumbs items={[{ label: "首页", href: "/" }, { label: "创始人" }]} />
              <p className="kicker">创始人 · 邢昊天</p>
              <h1 style={{ marginBottom: 6 }}>
                邢昊天
                <span style={{ fontSize: ".4em", color: "var(--gold-400)", letterSpacing: ".1em", marginLeft: 16, fontWeight: 400, fontFamily: "var(--font-body)" }}>邢总</span>
              </h1>
              <p style={{ fontSize: 14, letterSpacing: ".12em", color: "rgba(255,255,255,.6)", marginBottom: 22 }}>
                《天天商盟》平台创始人 · 万企汇董事长 · 百推书院院长
              </p>
              <p className="lead" style={{ marginBottom: 26 }}>
                全国百强讲师、国际认证心理咨询师、企业培训师，五百强企业商学院搭建者。以名师智慧与产业资源，陪企业家走得更稳、更远。
              </p>
              <div className="actions">
                <a className="btn btn-gold" href="#join">预约邢老师 <Arrow /></a>
                <a className="btn btn-outline" href="#join">邀请授课 / 合作</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="bio">
        <div className="container">
          <SectionHead align="left" kicker="个人简介" title="在商海中，做那个「行稳致远」的人" />
          <div className="bio-body" style={{ maxWidth: 880 }}>
            <p>邢昊天（邢总），《天天商盟》平台创始人、万企汇董事长、百推书院院长。长期深耕企业培训与商协会生态，是集「名师智慧、产业资源、心理洞察」于一身的实战型商界领袖。</p>
            <p>作为<span className="hl">全国百强讲师</span>与<span className="hl">企业培训师</span>，他常年为企业家与管理者授课，擅长把复杂的经营问题拆解成可执行的方法；作为<span className="hl">国际认证心理咨询师</span>，他更懂人、懂团队、懂组织背后的情绪与关系，让管理不止于制度，更抵达人心。</p>
            <p>他主导为<span className="hl">五百强企业搭建商学院</span>，并在多家商协会任职，积累了丰富的企业与社会资源。他相信：企业的长期主义，不是跑得快，而是走得稳。</p>
            <div className="bio-tags">
              {["企业战略", "组织与人才", "商协会运营", "心理赋能", "商学院搭建"].map((t) => <span key={t}>{t}</span>)}
            </div>
          </div>
        </div>
      </section>

      <section className="section alt" id="expertise">
        <div className="container">
          <SectionHead kicker="擅长领域" title="四件事，做到极致" />
          <div className="expertise-grid">
            {expertise.map((e) => (
              <div className="expertise-item" key={e.title}>
                <div className="ico"><Icon name={expertIcons[e.title]} /></div>
                <div><h4>{e.title}</h4><p>{e.desc}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="credentials">
        <div className="container">
          <SectionHead kicker="资质与背书" title="看得见的专业" />
          <div className="cred-grid">
            {credentials.map((c) => (
              <div className="cred-card" key={c.title}>
                <div className="ico"><Icon name={credIcons[c.icon]} /></div>
                <div><b>{c.title}</b><span>{c.sub}</span></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section alt" id="courses">
        <div className="container">
          <div className="news-head">
            <div><p className="kicker">代表课程</p><h2 className="section-title">把经验，变成你的能力</h2></div>
            <Link className="btn-link" href="/baitui">全部课程 <Arrow /></Link>
          </div>
          <div className="course-grid">
            {founderCourses.map((c) => (
              <article className="course-card" key={c.slug}>
                <div className={"course-cover" + (c.cover > 1 ? " c" + c.cover : "")}><span className="tag">{c.category}</span></div>
                <div className="course-body">
                  <h3>{c.title}</h3>
                  <div className="course-meta"><span>{c.teacher}</span><span>{c.duration}</span></div>
                </div>
                <div className="course-foot">
                  <div className="price">{yuan(c.price)}<small>/人</small></div>
                  <Link className="btn btn-gold btn-sm" href={`/course/${c.slug}`}>了解</Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Cta
        title={<>与邢老师面对面，<em>把问题聊透</em></>}
        sub="预约 1 对 1 咨询，或邀请授课、共建商学院。"
        primary={{ label: "预约咨询", href: "/service" }}
        secondary={{ label: "合作洽谈", href: "#contact" }}
      />
    </SiteShell>
  );
}
