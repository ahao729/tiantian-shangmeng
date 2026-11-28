import type { CSSProperties } from "react";
import AdminTop from "@/components/admin/AdminTop";
import { listApplications, listCourses, listLeads, listMembers } from "@/lib/db";

export const dynamic = "force-dynamic";

const LEVELS = ["普通会员", "理事单位", "副会长单位"];

export default async function AdminDashboard() {
  const members = await listMembers();
  const pending = await listApplications("待审核");
  const courses = await listCourses();
  const leads = await listLeads();
  const enrolled = courses.reduce((s, c) => s + Number(c.enrolled ?? 0), 0);

  const stats = [
    { label: "会员总数", value: String(members.length), note: "来自会员名录" },
    { label: "待审申请", value: String(pending.length), note: pending.length ? "需尽快处理" : "暂无待办" },
    { label: "课程数", value: String(courses.length), note: "含草稿" },
    { label: "课程报名", value: String(enrolled), note: "累计报名人次" },
  ];

  const chart = [
    { day: "12.01", h: 46 }, { day: "12.02", h: 62 }, { day: "12.03", h: 54 },
    { day: "12.04", h: 78 }, { day: "12.05", h: 69 }, { day: "12.06", h: 88 }, { day: "12.07", h: 74 },
  ];

  return (
    <>
      <AdminTop title="数据看板" />
      <div className="admin-body">
        <div className="stat-cards">
          {stats.map((s) => (
            <div className="stat-card" key={s.label}>
              <span>{s.label}</span>
              <b>{s.value}</b>
              <i>{s.note}</i>
            </div>
          ))}
        </div>

        <div className="panel">
          <div className="panel-head"><h2>近 7 日新增会员</h2><a href="#">导出数据</a></div>
          <div className="chart">
            {chart.map((d) => (
              <div className="bar" key={d.day}>
                <i style={{ "--h": d.h + "%" } as CSSProperties} />
                <span>{d.day}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head"><h2>待审核入会申请</h2><a href="/admin/applications">去处理 →</a></div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>企业名称</th><th>行业</th><th>申请等级</th><th>提交时间</th><th>操作</th></tr></thead>
              <tbody>
                {pending.map((a) => (
                  <tr key={String(a.id)}>
                    <td className="t-strong">{String(a.company)}</td>
                    <td>{String(a.industry)}</td>
                    <td>{LEVELS[Number(a.level) - 1]}</td>
                    <td>{String(a.submitted)}</td>
                    <td><a className="link-mini" href="/admin/applications">审核</a></td>
                  </tr>
                ))}
                {pending.length === 0 ? <tr><td colSpan={5}>暂无待审核申请</td></tr> : null}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head"><h2>最新咨询线索</h2><a href="#">全部线索 →</a></div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>企业</th><th>联系人</th><th>需求</th><th>来源</th><th>处理状态</th></tr></thead>
              <tbody>
                {leads.map((l) => (
                  <tr key={String(l.id)}>
                    <td className="t-strong">{String(l.company)}</td>
                    <td>{String(l.contact)}</td>
                    <td>{String(l.need || "—")}</td>
                    <td>官网表单</td>
                    <td><span className="badge badge-wait">{String(l.status)}</span></td>
                  </tr>
                ))}
                {leads.length === 0 ? <tr><td colSpan={5}>暂无线索，可在企业服务页提交表单试试</td></tr> : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
