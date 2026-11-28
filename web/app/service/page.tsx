import SiteShell from "@/components/SiteShell";
import SectionHead from "@/components/SectionHead";
import Cta from "@/components/Cta";
import Crumbs from "@/components/Crumbs";
import Icon from "@/components/Icon";
import ConsultForm from "@/components/ConsultForm";
import { Arrow } from "@/components/icons";
import { services, clientLogos, cases } from "@/lib/data";

export const metadata = { title: "企业服务 · 深度赋能 | 天天商盟" };

export default function ServicePage() {
  return (
    <SiteShell>
      <section className="page-hero">
        <div className="container">
          <div className="page-hero-inner">
            <Crumbs items={[{ label: "首页", href: "/" }, { label: "企业服务" }]} />
            <p className="kicker">企业服务 · 深度赋能</p>
            <h1>把能力，<em>沉淀进企业</em></h1>
            <p className="lead">从商学院搭建到内训定制，再到心理与组织咨询，一对一把能力沉淀进企业，让增长不再只依赖某个人。</p>
            <div className="actions">
              <a className="btn btn-gold" href="#consult">预约诊断 <Arrow /></a>
              <a className="btn btn-outline" href="#services">查看服务</a>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="services">
        <div className="container">
          <SectionHead kicker="服务矩阵" title="四类服务，覆盖企业成长关键环节" desc="根据企业所处阶段，可单点采购，也可组合成年度陪跑方案。" />
          <div className="service-grid">
            {services.map((s) => (
              <article className="service-card" key={s.title}>
                <div className="service-ico"><Icon name={s.icon} /></div>
                <div className="service-body">
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                  <ul className="service-list">
                    {s.feats.map((f) => <li key={f}>{f}</li>)}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section alt" id="process">
        <div className="container">
          <SectionHead kicker="服务流程" title="四步，把方案落到结果" desc="从诊断到复盘，全程有交付物、有节奏、有验收。" />
          <div className="steps">
            <div className="step"><div className="step-no">01</div><h4>需求诊断</h4><p>访谈关键人，梳理业务与组织问题，明确目标与边界。</p></div>
            <div className="step"><div className="step-no">02</div><h4>方案设计</h4><p>定制课程或咨询方案，明确节奏、交付物与验收标准。</p></div>
            <div className="step"><div className="step-no">03</div><h4>落地执行</h4><p>驻场授课、工作坊与一对一辅导，边做边调、快速迭代。</p></div>
            <div className="step"><div className="step-no">04</div><h4>复盘迭代</h4><p>阶段性复盘，沉淀方法与工具，形成企业自己的长效机制。</p></div>
          </div>
        </div>
      </section>

      <section className="section" id="cases">
        <div className="container">
          <SectionHead kicker="客户与案例" title="被信任的选择" desc="覆盖制造、零售、教育、健康、科技等多个行业。" />
          <div className="logo-wall">
            {clientLogos.map((l) => <div key={l}>{l}</div>)}
          </div>
          <div className="case-grid" style={{ marginTop: 36 }}>
            {cases.map((c) => (
              <article className="case-card" key={c.company}>
                <div className="case-top">
                  <div className="case-logo">{c.logo}</div>
                  <div><h3>{c.company}</h3><span className="case-tag">{c.tag}</span></div>
                </div>
                <div className="case-body"><p>{c.desc}</p></div>
                <div className="case-metric"><b>{c.metric}</b><span>{c.metricLabel}</span></div>
                <div className="case-foot"><a className="btn-link" href="#">查看案例 <Arrow /></a></div>
              </article>
            ))}
          </div>
          <p className="note">※ 客户名称与案例数据为示意，正式上线替换为经授权的真实内容。</p>
        </div>
      </section>

      <section className="section alt" id="consult">
        <div className="container">
          <ConsultForm />
        </div>
      </section>

      <Cta
        title={<>聊聊你的企业，<em>从一次诊断开始</em></>}
        sub="把问题说清楚，我们把路径给到你。"
        primary={{ label: "预约诊断", href: "#consult" }}
        secondary={{ label: "电话咨询", href: "#contact" }}
      />
    </SiteShell>
  );
}
