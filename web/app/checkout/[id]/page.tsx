import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import SiteShell from "@/components/SiteShell";
import Crumbs from "@/components/Crumbs";
import PayPanel from "@/components/PayPanel";
import { currentUser, isAdmin } from "@/lib/auth";
import { getOrder } from "@/lib/db";

export const metadata = { title: "订单支付 | 天天商盟" };
export const dynamic = "force-dynamic";

const TYPE_LABEL: Record<string, string> = { course: "课程报名", membership: "会员续费" };

export default async function CheckoutPage({ params }: { params: { id: string } }) {
  const user = await currentUser();
  if (!user) redirect(`/login?next=/checkout/${params.id}`);

  const order = await getOrder(params.id);
  if (!order) notFound();
  if (order.user_id !== user.id && !isAdmin(user)) notFound();

  return (
    <SiteShell user>
      <div className="page-body">
        <div className="container" style={{ maxWidth: 760 }}>
          <div className="crumb-bar">
            <Link href="/">首页</Link><span className="sep">/</span>
            <Link href="/member">会员中心</Link><span className="sep">/</span>
            <span>订单支付</span>
          </div>

          <div className="panel">
            <div className="panel-head"><h2>订单支付</h2><span className="badge badge-wait">{order.status}</span></div>

            <div className="kv">
              <div><span>订单号</span><b>{order.id}</b></div>
              <div><span>订单类型</span><b>{TYPE_LABEL[order.type] ?? order.type}</b></div>
              <div><span>订单内容</span><b>{order.title}</b></div>
              <div><span>订单金额</span><b>¥{Number(order.amount).toLocaleString("zh-CN")}</b></div>
              <div><span>下单时间</span><b>{new Date(order.created_at).toLocaleString("zh-CN")}</b></div>
              <div><span>下单账号</span><b>{order.user_phone || user.phone}</b></div>
            </div>

            <PayPanel orderId={order.id} amount={Number(order.amount)} status={order.status} />
          </div>

          <p className="note">※ 演示环境不接入真实支付网关，点击「模拟支付」即完成支付。</p>
        </div>
      </div>
    </SiteShell>
  );
}
