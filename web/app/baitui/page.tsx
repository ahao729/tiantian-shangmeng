import Link from "next/link";
import SiteShell from "@/components/SiteShell";
import SectionHead from "@/components/SectionHead";
import Cta from "@/components/Cta";
import Crumbs from "@/components/Crumbs";
import Icon from "@/components/Icon";
import CourseFilter from "@/components/CourseFilter";
import { Arrow } from "@/components/icons";
import { teachers, testimonials, schedule } from "@/lib/data";

export const metadata = { title: "百推书院 · 名师领学 | 天天商盟" };

export default function BaituiPage() {
  return (
    <SiteShell>
      <section className="page-hero">
        <div className="container">
          <div className="page-hero-inner">
            <Crumbs items={[{ label: "首页", href: "/" }, { label: "百推书院" }]} />
            <p className="kicker">百推书院 · 知识成长</p>
            <h1>向名师学，<em>与同行练</em></h1>
            <p className="lead">名师领学、系统课程、实战训练营，把经营方法真正变成企业的增长结果。</p>
            <div className="actions">
              <a className="btn btn-gold" href="#courses">浏览课程 <Arrow /></a>
              <a className="btn btn-outline" href="#join">咨询课程顾问</a>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead kicker="书院理念" title="学得会，用得上，落得下" desc="不做纸上谈兵，只做能带回企业的真方法。" />
          <div className="value-grid">
            <article className="value-card">
              <div className="value-ico"><Icon name="cap" /></div>
              <h3>名师亲授</h3>
              <p>全国百强讲师与一线操盘手授课，讲的是打过仗的经验，不是理论。</p>
            </article>
            <article className="value-card">
              <div className="value-ico"><Icon name="book" /></div>
              <h3>系统课程</h3>
              <p>从战略到执行、从团队到品牌，按企业阶段设计完整学习路径。</p>
            </article>
            <article className="value-card">
              <div className="value-ico"><Icon name="target" /></div>
              <h3>落地陪跑</h3>
              <p>课后有作业、有复盘、有陪跑，把课程内容变成企业里的真实动作。</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section alt" id="courses">
        <div className="container">
          <SectionHead align="left" kicker="课程体系" title="从公开课到认证班" desc="按企业阶段与学习目标分层，总有一门适合你。" />
          <CourseFilter />
          <p className="note">※ 课程名称、讲师与价格为示意，正式上线以课程详情页为准。</p>
        </div>
      </section>

      <section className="section" id="teachers">
        <div className="container">
          <SectionHead kicker="名师团队" title="与真正做过的人学" desc="首席导师由创始人邢昊天亲自授课，联袂多位实战导师。" />
          <div className="teacher-grid">
            {teachers.map((t) => (
              <article className={"teacher-card" + (t.founder ? " is-founder" : "")} key={t.name + t.role}>
                <div className="teacher-avatar">
                  {t.founder ? <img src="/images/founder-avatar.jpg?v=3" alt={t.name} /> : t.initial}
                </div>
                <h4>{t.name}</h4>
                <p className="teacher-role">{t.role}</p>
                <p>{t.desc}</p>
              </article>
            ))}
          </div>
          <p className="note">※ 特聘导师为示意占位，师资持续引入中。</p>
        </div>
      </section>

      <section className="section alt" id="voices">
        <div className="container">
          <SectionHead kicker="学员见证" title="他们的改变，看得见" />
          <div className="quote-grid">
            {testimonials.map((t) => (
              <article className="quote-card" key={t.name}>
                <p>{t.quote}</p>
                <div className="quote-who">
                  <span className="av">{t.initial}</span>
                  <div><b>{t.name}</b><span>{t.role}</span></div>
                </div>
              </article>
            ))}
          </div>
          <p className="note">※ 学员见证为示意内容，正式上线替换为经本人授权的真实反馈。</p>
        </div>
      </section>

      <section className="section" id="schedule">
        <div className="container">
          <div className="news-head">
            <div><p className="kicker">开课预告</p><h2 className="section-title">近期课程安排</h2></div>
            <Link className="btn-link" href="#courses">全部课程 <Arrow /></Link>
          </div>
          <div className="news-grid">
            {schedule.map((s) => (
              <article className="news-card" key={s.slug}>
                <div className="news-meta"><span className="news-cat">{s.cat}</span><span className="news-date">{s.date}</span></div>
                <h3><Link href={`/course/${s.slug}`}>{s.title}</Link></h3>
                <p>{s.desc}</p>
                <Link className="btn-link" href={`/course/${s.slug}`}>了解详情 <Arrow /></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Cta
        title={<>加入百推书院，<em>把方法变成结果</em></>}
        sub="名师指路、同行陪练，让每一分投入都有回报。"
        primary={{ label: "选课报名", href: "#courses" }}
        secondary={{ label: "咨询顾问", href: "#contact" }}
      />
    </SiteShell>
  );
}
