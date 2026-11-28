import Link from "next/link";
import { redirect } from "next/navigation";
import SiteShell from "@/components/SiteShell";
import MemberSide from "@/components/MemberSide";
import RenewButtons from "@/components/RenewButtons";
import { MemberProfileForm, MemberPasswordForm } from "@/components/MemberForms";
import { currentUser } from "@/lib/auth";
import { listOrders, listEnrollments, listEvents, listLeads } from "@/lib/db";
import { LEVEL_LABEL } from "@/lib/data";

export const metadata = { title: "会员中心 | 天天商盟" };
export const dynamic = "force-dynamic";

const statusCls: Record<string, string> = {
  已支付: "badge-ok",
  待支付: "badge-wait",
  已取消: "badge-gray",
  已退款: "badge-info",
};

const leadCls: Record<string, string> = {
  待跟进: "badge-wait",
  跟进中: "badge-info",
  已签约: "badge-ok",
  已流失: "badge-gray",
};

const TYPE_LABEL: Record<string, string> = { course: "课程报名", membership: "会员续费" };

export default async function MemberPage() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/member");

  const [orders, enrollments, allEvents, allLeads] = await Promise.all([
    listOrders({ userId: user.id }),
    listEnrollments(user.id),
    listEvents(),
    listLeads(),
  ]);

  const myLeads = allLeads.filter((l) => l.phone === user.phone);
  const events = allEvents.filter((e) => e.status !== "草稿").slice(0, 4);

  const levelLabel = LEVEL_LABEL[(user.level as 1 | 2 | 3) ?? 1] ?? "普通会员";
  const paidTotal = orders.filter((o) => o.status === "已支付").reduce((s, o) => s + Number(o.amount), 0);

  return (
    <SiteShell user>
      <div className="page-body">
        <div className="container">
          <div className="crumb-bar">
            <Link href="/">首页</Link><span className="sep">/</span><span>会员中心</span>
          </div>

          <div className="console">
            <MemberSide name={user.name} levelLabel={levelLabel} status={user.status} />

            <div>
              <div className="panel" id="overview">
                <div className="panel-head"><h2>概览</h2><Link href="/wanqi">查看会员权益 →</Link></div>
                <div className="overview">
                  <div className="ov-card"><span>会员等级</span><b style={{ fontSize: 18, marginTop: 12 }}>{levelLabel}</b></div>
                  <div className="ov-card"><span>有效期至</span><b style={{ fontSize: 18, marginTop: 12 }}>{user.expiry || "—"}</b></div>
                  <div className="ov-card"><span>已购课程</span><b>{enrollments.length}<em>门</em></b></div>
                  <div className="ov-card"><span>累计消费</span><b style={{ fontSize: 20 }}>¥{paidTotal.toLocaleString("zh-CN")}</b></div>
                </div>
              </div>

              <div className="panel" id="courses">
                <div className="panel-head"><h2>我的课程</h2><Link href="/baitui">去选课 →</Link></div>
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>课程</th><th>开课时间</th><th>时长</th><th>状态</th><th>操作</th></tr></thead>
                    <tbody>
                      {enrollments.map((e) => (
                        <tr key={e.id}>
                          <td className="t-strong">{e.title ?? e.course_slug}</td>
                          <td>{e.date ?? "—"}</td>
                          <td>{e.duration ?? "—"}</td>
                          <td><span className="badge badge-ok">已报名</span></td>
                          <td><Link className="link-mini" href={`/course/${e.course_slug}`}>查看</Link></td>
                        </tr>
                      ))}
                      {enrollments.length === 0 ? (
                        <tr><td colSpan={5}>还没有报名课程，<Link className="link-mini" href="/baitui">去选课</Link></td></tr>
                      ) : null}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="panel" id="orders">
                <div className="panel-head"><h2>我的订单</h2><span className="note" style={{ margin: 0 }}>共 {orders.length} 笔</span></div>
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>订单号</th><th>类型</th><th>内容</th><th>金额</th><th>状态</th><th>操作</th></tr></thead>
                    <tbody>
                      {orders.map((o) => (
                        <tr key={o.id}>
                          <td>{o.id}</td>
                          <td>{TYPE_LABEL[o.type] ?? o.type}</td>
                          <td>{o.title}</td>
                          <td className="t-strong">¥{Number(o.amount).toLocaleString("zh-CN")}</td>
                          <td><span className={"badge " + (statusCls[o.status] ?? "badge-gray")}>{o.status}</span></td>
                          <td><Link className="link-mini" href={`/checkout/${o.id}`}>{o.status === "待支付" ? "去支付" : "查看"}</Link></td>
                        </tr>
                      ))}
                      {orders.length === 0 ? <tr><td colSpan={6}>暂无订单</td></tr> : null}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="panel" id="renew">
                <div className="panel-head"><h2>会员续费 / 升级</h2><Link href="/wanqi">权益对比 →</Link></div>
                <RenewButtons />
                <p className="note">※ 支付成功后立即生效，有效期在原到期日基础上顺延 12 个月。</p>
              </div>

              <div className="panel" id="events">
                <div className="panel-head"><h2>我的活动</h2><Link href="/service#consult">线下活动咨询 →</Link></div>
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>活动</th><th>类型</th><th>时间</th><th>地点</th><th>名额</th><th>状态</th><th>操作</th></tr></thead>
                    <tbody>
                      {events.map((e) => (
                        <tr key={e.id}>
                          <td className="t-strong">{e.title}</td>
                          <td>{e.type}</td>
                          <td>{e.date || "—"}</td>
                          <td>{e.location || "—"}</td>
                          <td>{e.enrolled}/{e.capacity || "—"}</td>
                          <td><span className={"badge " + (e.status === "报名中" ? "badge-ok" : "badge-gray")}>{e.status}</span></td>
                          <td>
                            {e.status === "报名中" ? (
                              <Link className="link-mini" href="/service#consult">报名咨询</Link>
                            ) : (
                              <span className="note" style={{ margin: 0 }}>—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                      {events.length === 0 ? <tr><td colSpan={7}>近期暂无活动</td></tr> : null}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="panel" id="connections">
                <div className="panel-head"><h2>我的对接</h2><Link href="/service#consult">提交对接需求 →</Link></div>
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>企业</th><th>需求</th><th>提交时间</th><th>状态</th><th>顾问备注</th></tr></thead>
                    <tbody>
                      {myLeads.map((l) => (
                        <tr key={l.id}>
                          <td className="t-strong">{l.company}</td>
                          <td>{l.need}{l.message ? ` · ${l.message}` : ""}</td>
                          <td style={{ fontSize: 12 }}>{new Date(l.created_at).toLocaleDateString("zh-CN")}</td>
                          <td><span className={"badge " + (leadCls[l.status] ?? "badge-gray")}>{l.status}</span></td>
                          <td className="note" style={{ margin: 0 }}>{l.note || "—"}</td>
                        </tr>
                      ))}
                      {myLeads.length === 0 ? (
                        <tr><td colSpan={5}>还没有提交过对接需求，<Link className="link-mini" href="/service#consult">立即提交</Link></td></tr>
                      ) : null}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="panel" id="profile">
                <div className="panel-head"><h2>企业资料</h2><span className="form-hint">用于会员名录与对接匹配</span></div>
                <MemberProfileForm name={user.name} company={user.company || ""} />
                <div className="kv" style={{ marginTop: 8 }}>
                  <div><span>登录手机号</span><b>{user.phone}</b></div>
                  <div><span>会员等级</span><b>{levelLabel}</b></div>
                  <div><span>有效期至</span><b>{user.expiry || "—"}</b></div>
                  <div><span>会员状态</span><b>{user.status}</b></div>
                </div>
              </div>

              <div className="panel" id="security">
                <div className="panel-head"><h2>账号安全</h2><span className="form-hint">修改登录密码</span></div>
                <MemberPasswordForm />
              </div>
            </div>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
