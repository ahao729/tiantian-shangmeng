import Link from "next/link";
import { notFound } from "next/navigation";
import SiteShell from "@/components/SiteShell";
import Cta from "@/components/Cta";
import Crumbs from "@/components/Crumbs";
import { Arrow } from "@/components/icons";
import { getArticleBySlug, listArticles } from "@/lib/db";
import type { NewsBlock } from "@/lib/data";

export const dynamic = "force-dynamic";

type ArticleRow = {
  title: string;
  category: string;
  date: string;
  views: number;
  author: string;
  tags: string[];
  blocks: NewsBlock[];
  cover_url?: string | null;
};

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const a = (await getArticleBySlug(params.slug)) as unknown as ArticleRow | null;
  return { title: a ? `${a.title} | 天天商盟资讯` : "资讯 | 天天商盟" };
}

export default async function NewsDetailPage({ params }: { params: { slug: string } }) {
  const article = (await getArticleBySlug(params.slug)) as unknown as ArticleRow | null;
  if (!article) notFound();

  const related = ((await listArticles()) as unknown as Array<Record<string, unknown>>)
    .filter((a) => a.slug !== params.slug)
    .slice(0, 3);

  return (
    <SiteShell>
      <section className="page-hero">
        <div className="container">
          <div className="page-hero-inner" style={{ maxWidth: 900 }}>
            <Crumbs items={[{ label: "首页", href: "/" }, { label: "资讯", href: "/news" }, { label: "正文" }]} />
            <p className="kicker">{article.category}</p>
            <h1 style={{ fontSize: "clamp(26px,3.2vw,40px)", lineHeight: 1.4 }}>{article.title}</h1>
            <div className="hero-meta">
              <span>{article.date}</span>
              <span>阅读 {article.views}</span>
              <span>作者：{article.author}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <article className="article">
            <div className="article-body">
              {article.cover_url ? (
                <img src={article.cover_url} alt={article.title} style={{ width: "100%", borderRadius: 14, marginBottom: 24, display: "block" }} />
              ) : null}
              {(article.blocks || []).map((b, i) => {
                switch (b.type) {
                  case "p":
                    return <p key={i}>{b.text}</p>;
                  case "h2":
                    return <h2 key={i}>{b.text}</h2>;
                  case "h3":
                    return <h3 key={i}>{b.text}</h3>;
                  case "ul":
                    return <ul key={i}>{b.items.map((it, j) => <li key={j}>{it}</li>)}</ul>;
                  case "quote":
                    return <blockquote key={i}>{b.text}</blockquote>;
                  default:
                    return null;
                }
              })}

              <div className="article-tags">
                {(article.tags || []).map((t) => <span key={t}>{t}</span>)}
              </div>
              <div className="share">
                <span>分享：</span>
                <a href="#">微信</a><a href="#">复制链接</a><a href="#">微博</a>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="section alt" id="related">
        <div className="container">
          <div className="news-head">
            <div><p className="kicker">相关阅读</p><h2 className="section-title" style={{ fontSize: "clamp(24px,2.6vw,30px)" }}>继续了解</h2></div>
            <Link className="btn-link" href="/news">全部资讯 <Arrow /></Link>
          </div>
          <div className="news-grid">
            {related.map((a) => (
              <article className="news-card" key={String(a.slug)}>
                <div className="news-meta"><span className="news-cat">{String(a.category)}</span><span className="news-date">{String(a.date)}</span></div>
                <h3><Link href={`/news/${a.slug}`}>{String(a.title)}</Link></h3>
                <p>{String(a.excerpt ?? "")}</p>
                <Link className="btn-link" href={`/news/${a.slug}`}>阅读全文 <Arrow /></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Cta
        title={<>加入万企汇，<em>让生意连起来</em></>}
        sub="与优秀企业同行，共享资源与机会。"
        primary={{ label: "申请入会", href: "/wanqi" }}
        secondary={{ label: "预约咨询", href: "#contact" }}
      />
    </SiteShell>
  );
}
