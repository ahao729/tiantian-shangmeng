import Link from "next/link";
import { redirect } from "next/navigation";
import SiteShell from "@/components/SiteShell";
import Icon from "@/components/Icon";
import LogoutButton from "@/components/LogoutButton";
import RenewButtons from "@/components/RenewButtons";
import { currentUser } from "@/lib/auth";
import { listOrders, listEnrollments } from "@/lib/db";
import { LEVEL_LABEL } from "@/lib/data";

export const metadata = { title: "会员中心 | 天天商盟" };
export const dynamic = "force-dynamic";

const sideItems = [
  { label: "概览", icon: "grid", active: true },
  { label: "我的课程", icon: "book" },
  { label: "我的订单", icon: "receipt" },
  { label: "会员续费", icon: "shield" },
  { label: "我的活动", icon: "calendar" },
  { label: "我的对接", icon: "link" },
  { label: "企业资料", icon: "building" },
  { label: "账号安全", icon: "key" },
];

const statusCls: Record<string, string> = {
  已支付: "badge-ok",
  待支付: "badge-wait",
  已取消: "badge-gray",
  已退款: "badge-info",
};

const TYPE_LABEL: Record<string, string> = { course: "课程报名", membership: "会员续费" };

export default async function MemberPage() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/member");

  const [orders, enrollments] = await Promise.all([
    listOrders({ userId: user.id }),
    listEnrollments(user.id),
  ]);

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
            <aside className="side-nav">
              <div className="side-user">
                <span className="av">{(user.name || "会").slice(0, 1)}</span>
                <div><b>{user.name}</b><span>{levelLabel} · {user.status}</span></div>
              </div>
              {sideItems.map((it) => (
                <a key={it.label} href="#" className={it.active ? "is-active" : undefined}>
                  <Icon name={it.icon} />
                  {it.label}
                </a>
              ))}
              <div style={{ padding: "12px 12px 4px", borderTop: "1px solid var(--line)", marginTop: 8 }}>
                <LogoutButton className="link-mini" />
              </div>
            </aside>

            <div>
              <div className="panel">
                <div className="panel-head"><h2>概览</h2><Link href="/wanqi">查看会员权益 →</Link></div>
                <div className="overview">
                  <div className="ov-card"><span>会员等级</span><b style={{ fontSize: 18, marginTop: 12 }}>{levelLabel}</b></div>
                  <div className="ov-card"><span>有效期至</span><b style={{ fontSize: 18, marginTop: 12 }}>{user.expiry || "—"}</b></div>
                  <div className="ov-card"><span>已购课程</span><b>{enrollments.length}<em>门</em></b></div>
                  <div className="ov-card"><span>累计消费</span><b style={{ fontSize: 20 }}>¥{paidTotal.toLocaleString("zh-CN")}</b></div>
                </div>
              </div>

              <div className="panel">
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

              <div className="panel">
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
                          <td>
                            {o.status === "待支付" ? (
                              <Link className="link-mini" href={`/checkout/${o.id}`}>去支付</Link>
                            ) : (
                              <Link className="link-mini" href={`/checkout/${o.id}`}>查看</Link>
                            )}
                          </td>
                        </tr>
                      ))}
                      {orders.length === 0 ? <tr><td colSpan={6}>暂无订单</td></tr> : null}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="panel">
                <div className="panel-head"><h2>会员续费 / 升级</h2><Link href="/wanqi">权益对比 →</Link></div>
                <RenewButtons />
                <p className="note">※ 支付成功后立即生效，有效期在原到期日基础上顺延 12 个月。</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
