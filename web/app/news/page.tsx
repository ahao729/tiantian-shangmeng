import SiteShell from "@/components/SiteShell";
import Cta from "@/components/Cta";
import Crumbs from "@/components/Crumbs";
import NewsBrowser from "@/components/NewsBrowser";

export const metadata = { title: "平台资讯 | 天天商盟" };

export default function NewsPage() {
  return (
    <SiteShell>
      <section className="page-hero">
        <div className="container">
          <div className="page-hero-inner">
            <Crumbs items={[{ label: "首页", href: "/" }, { label: "资讯" }]} />
            <p className="kicker">平台资讯</p>
            <h1>看见平台，<em>看见同行</em></h1>
            <p className="lead">平台动态、课程预告、创始人观点与行业观察，在这里了解天天商盟的最新进展。</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <NewsBrowser />
        </div>
      </section>

      <Cta
        title={<>关注天天商盟，<em>不错过每一次连接</em></>}
        sub="活动、课程与合作机会，第一时间同步给你。"
        primary={{ label: "关注公众号", href: "#contact" }}
        secondary={{ label: "联系我们", href: "#contact" }}
      />
    </SiteShell>
  );
}
