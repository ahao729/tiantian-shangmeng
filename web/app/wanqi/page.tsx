import Link from "next/link";
import SiteShell from "@/components/SiteShell";
import SectionHead from "@/components/SectionHead";
import Cta from "@/components/Cta";
import Crumbs from "@/components/Crumbs";
import MemberDirectory from "@/components/MemberDirectory";
import { Arrow } from "@/components/icons";
import { wanqiStats, benefitRows, benefitTiers, benefitReco, supply } from "@/lib/data";

export const metadata = { title: "万企汇 · 企业资源联盟 | 天天商盟" };

const isCheck = (v: string) => v === "✓";
const isDash = (v: string) => v === "—";

export default function WanqiPage() {
  return (
    <SiteShell>
      <section className="page-hero">
        <div className="container">
          <div className="page-hero-inner">
            <Crumbs items={[{ label: "首页", href: "/" }, { label: "万企汇" }]} />
            <p className="kicker">万企汇 · 企业资源联盟</p>
            <h1>万企汇聚，<em>结盟共赢</em></h1>
            <p className="lead">汇聚各行业优质企业，连接人脉、共享供需、协同发展。在这里，找资源、找合作、找伙伴，都变得更简单。</p>
            <div className="actions">
              <a className="btn btn-gold" href="#join">申请入会 <Arrow /></a>
              <a className="btn btn-outline" href="#benefit">查看会员权益</a>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="stat-strip">
            {wanqiStats.map((s) => (
              <div key={s.label}>
                <b>{s.num}<em>{s.suffix}</em></b>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section alt" id="benefit">
        <div className="container">
          <SectionHead kicker="会员权益" title="三级会员，权益层层进阶" desc="从展示到对接，从参与到共建，选择适合企业阶段的会员身份。" />
          <div className="benefit">
            <div className="benefit-head">
              <div>会员权益</div>
              {benefitTiers.map((t, i) => (
                <div key={t} className={i === benefitReco ? "col-reco" : undefined}>
                  {t}{i === benefitReco ? <span className="reco-badge">推荐</span> : null}
                </div>
              ))}
            </div>
            {benefitRows.map((row) => (
              <div className="benefit-row" key={row.label}>
                <div>{row.label}</div>
                {row.values.map((v, i) => (
                  <div key={i} className={i === benefitReco ? "col-reco" : undefined}>
                    {isCheck(v) ? <span className="ok">✓</span> : isDash(v) ? <span className="dash">—</span> : v}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <p className="note">※ 权益等级与价格以正式入会协议为准，本页为示意内容。</p>
        </div>
      </section>

      <section className="section" id="directory">
        <div className="container">
          <SectionHead align="left" kicker="会员名录" title="与优秀企业同行" desc="覆盖智能制造、连锁零售、教育培训、大健康等多个行业。" />
          <MemberDirectory />
          <p className="note">※ 会员企业为示意占位，正式上线替换为真实且获授权的会员信息。</p>
        </div>
      </section>

      <section className="section alt" id="supply">
        <div className="container">
          <SectionHead align="left" kicker="供需对接" title="把需求说清楚，把资源对接上" desc="会员发布的真实需求与资源，平台协助撮合跟进。" />
          <div className="toolbar">
            <div className="chips">
              <button className="chip is-active">全部</button>
              <button className="chip">求合作</button>
              <button className="chip">供资源</button>
            </div>
          </div>
          <div className="supply-list">
            {supply.map((s, i) => (
              <article className="supply-item" key={i}>
                <span className={"supply-type " + (s.type === "need" ? "type-need" : "type-offer")}>
                  {s.type === "need" ? "求合作" : "供资源"}
                </span>
                <div>
                  <h4>{s.title}</h4>
                  <p>{s.meta}</p>
                </div>
                <a className="btn-link" href="#">申请对接 <Arrow /></a>
              </article>
            ))}
          </div>
          <p className="note">※ 供需信息为示意占位，正式上线由会员自主发布。</p>
        </div>
      </section>

      <section className="section" id="process">
        <div className="container">
          <SectionHead kicker="入会流程" title="四步，成为万企汇会员" desc="流程透明、专人跟进，从申请到授牌通常 5 个工作日内完成。" />
          <div className="steps">
            <div className="step"><div className="step-no">01</div><h4>提交申请</h4><p>填写企业信息与入会意向，选择会员等级。</p></div>
            <div className="step"><div className="step-no">02</div><h4>资质审核</h4><p>平台对企业的经营资质与行业口碑进行审核。</p></div>
            <div className="step"><div className="step-no">03</div><h4>确认会费</h4><p>确认会员等级与权益，完成会费缴纳。</p></div>
            <div className="step"><div className="step-no">04</div><h4>授牌入驻</h4><p>颁发会员牌匾，开通名录展示与对接权限。</p></div>
          </div>
        </div>
      </section>

      <Cta
        title={<>加入万企汇，<em>让生意连起来</em></>}
        sub="与优秀企业同行，共享资源与机会。"
        primary={{ label: "申请入会", href: "/login" }}
        secondary={{ label: "预约咨询", href: "#contact" }}
      />
    </SiteShell>
  );
}
