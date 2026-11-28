import { NextResponse } from "next/server";
import { cancelOrder, getOrder, payOrder, refundOrder } from "@/lib/db";
import { currentUser, isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "请先登录" }, { status: 401 });
  const order = await getOrder(params.id);
  if (!order) return NextResponse.json({ error: "订单不存在" }, { status: 404 });
  if (order.user_id !== user.id && !isAdmin(user)) {
    return NextResponse.json({ error: "无权查看该订单" }, { status: 403 });
  }
  return NextResponse.json(order);
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "请先登录" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const action = String(body.action || "");

  const order = await getOrder(params.id);
  if (!order) return NextResponse.json({ error: "订单不存在" }, { status: 404 });

  if (action === "pay" || action === "cancel") {
    if (order.user_id !== user.id && !isAdmin(user)) {
      return NextResponse.json({ error: "无权操作该订单" }, { status: 403 });
    }
  }
  if (action === "refund" && !isAdmin(user)) {
    return NextResponse.json({ error: "仅管理员可退款" }, { status: 403 });
  }

  if (action === "pay") {
    const r = await payOrder(params.id);
    return NextResponse.json(r, { status: r.ok ? 200 : 400 });
  }
  if (action === "cancel") {
    const ok = await cancelOrder(params.id);
    return NextResponse.json(ok ? { ok: true } : { ok: false, error: "当前状态不可取消" }, { status: ok ? 200 : 400 });
  }
  if (action === "refund") {
    const ok = await refundOrder(params.id);
    return NextResponse.json(ok ? { ok: true } : { ok: false, error: "当前状态不可退款" }, { status: ok ? 200 : 400 });
  }

  return NextResponse.json({ error: "不支持的操作" }, { status: 400 });
}
