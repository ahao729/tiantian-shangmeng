import Link from "next/link";
import { notFound } from "next/navigation";
import SiteShell from "@/components/SiteShell";
import Cta from "@/components/Cta";
import EnrollButton from "@/components/EnrollButton";
import { Arrow } from "@/components/icons";
import { courses, getCourse, yuan } from "@/lib/data";
import { listCourses } from "@/lib/db";

export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { slug: string } }) {
  const c = getCourse(params.slug);
  if (!c) return { title: "课程 | 百推书院" };
  return { title: `${c.title} | 百推书院 · 天天商盟`, description: c.excerpt };
}

export default async function CourseDetailPage({ params }: { params: { slug: string } }) {
  const course = getCourse(params.slug);
  if (!course) notFound();
  const related = courses.filter((c) => c.slug !== course.slug).slice(0, 3);

  const dbRow = (await listCourses()).find((c) => c.slug === course.slug);
  const cover = dbRow?.cover_url || undefined;
  const price = dbRow ? Number(dbRow.price) : course.price;
  const seats = dbRow ? Number(dbRow.seats) : course.seats;
  const enrolled = dbRow ? Number(dbRow.enrolled) : course.enrolled;

  return (
    <SiteShell>
      <div className="page-body">
        <div className="container">
          <div className="crumb-bar">
            <Link href="/">首页</Link><span className="sep">/</span>
            <Link href="/baitui">百推书院</Link><span className="sep">/</span>
            <span>{course.title}</span>
          </div>

          <div className="detail-grid">
            <div className="detail-main">
              <div
                className="course-banner"
                style={cover ? { backgroundImage: `url(${cover})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
              >
                {cover ? null : (
                  <>
                    <span className="blabel">{course.category} · 第 8 期</span>
                    <div className="play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></div>
                  </>
                )}
              </div>

              <div className="course-head">
                <h1 className="course-title">{course.title}</h1>
                <div className="course-info">
                  <span>
                    <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.4" /><path d="M5 20a7 7 0 0 1 14 0" /></svg>
                    主讲：{course.teacher}
                  </span>
                  <span>
                    <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" /><path d="M12 7v5l3 2" /></svg>
                    {course.duration}
                  </span>
                  <span>
                    <svg viewBox="0 0 24 24"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z" /><circle cx="12" cy="10" r="2.4" /></svg>
                    {course.location}
                  </span>
                  <span>
                    <svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></svg>
                    {course.date} 开课
                  </span>
                </div>
              </div>

              <div className="detail-card">
                <h2>课程介绍</h2>
                {course.intro.map((p, i) => <p key={i}>{p}</p>)}
              </div>

              <div className="detail-card">
                <h2>课程大纲</h2>
                <div className="outline">
                  {course.outline.map((o) => (
                    <div className="outline-item" key={o.title}>
                      <div className="outline-head"><span>{o.title}</span><small>{o.duration}</small></div>
                      <div className="outline-body">{o.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="detail-card">
                <h2>适合人群</h2>
                <ul>{course.audience.map((a) => <li key={a}>{a}</li>)}</ul>
              </div>

              {course.reviews.length > 0 ? (
                <div className="detail-card">
                  <h2>学员评价</h2>
                  {course.reviews.map((r) => (
                    <div className="review" key={r.name}>
                      <span className="av">{r.initial}</span>
                      <div>
                        <div className="who">{r.name}<span className="stars">{"★".repeat(r.rating)}</span></div>
                        <p>{r.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            <aside>
              <div className="buy-card">
                <div className="buy-price">
                  <b>{yuan(price)}</b>
                  {course.originalPrice ? <s>{yuan(course.originalPrice)}</s> : null}
                </div>
                <div className="buy-sub">含 {course.duration}课程 · 食宿自理</div>
                <div className="buy-meta">
                  <div><span>开课时间</span><b>{course.date}</b></div>
                  <div><span>上课地点</span><b>{course.location}</b></div>
                  <div><span>剩余名额</span><b>{Math.max(seats - enrolled, 0)} 席</b></div>
                </div>
                <EnrollButton slug={course.slug} />
                <a className="btn btn-outline-dark" href="#join">咨询课程顾问</a>
                <p className="buy-note">报名后请添加课程顾问微信，获取课前资料与开课通知。</p>
              </div>
            </aside>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="news-head">
            <div><p className="kicker">相关课程</p><h2 className="section-title">你可能还感兴趣</h2></div>
            <Link className="btn-link" href="/baitui">全部课程 <Arrow /></Link>
          </div>
          <div className="course-grid">
            {related.map((c) => (
              <article className="course-card" key={c.slug}>
                <div className={"course-cover" + (c.cover > 1 ? " c" + c.cover : "")}><span className="tag">{c.category}</span></div>
                <div className="course-body">
                  <h3><Link href={`/course/${c.slug}`}>{c.title}</Link></h3>
                  <div className="course-meta"><span>{c.teacher}</span><span>{c.duration}</span><span>{c.location}</span></div>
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
        title={<>还有疑问？<em>找课程顾问聊聊</em></>}
        sub="报名咨询、企业内训、课程合作，都可以直接联系我们。"
        primary={{ label: "预约咨询", href: "#contact" }}
        secondary={{ label: "返回课程列表", href: "/baitui" }}
      />
    </SiteShell>
  );
}
