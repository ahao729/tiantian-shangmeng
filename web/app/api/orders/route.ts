import { NextResponse } from "next/server";
import { createOrder, listCourses, listEnrollments, listOrders } from "@/lib/db";
import { currentUser, isAdmin } from "@/lib/auth";
import { getPlan } from "@/lib/plans";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "请先登录" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const all = searchParams.get("all") === "1" && isAdmin(user);
  const status = searchParams.get("status") || "";
  const orders = await listOrders(all ? { status } : { userId: user.id, status });
  return NextResponse.json(orders);
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "请先登录" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const type = String(body.type || "");
  const ref = String(body.ref || "");

  if (type === "course") {
    const course = (await listCourses()).find((c) => c.slug === ref);
    if (!course) return NextResponse.json({ error: "课程不存在" }, { status: 404 });
    if (course.status !== "已上架") return NextResponse.json({ error: "课程已下架" }, { status: 400 });

    const enrolled = await listEnrollments(user.id);
    if (enrolled.some((e) => e.course_slug === ref)) {
      return NextResponse.json({ error: "你已报名该课程" }, { status: 409 });
    }

    const order = await createOrder({
      userId: user.id,
      type: "course",
      ref,
      title: course.title,
      amount: Number(course.price),
    });
    return NextResponse.json(order, { status: 201 });
  }

  if (type === "membership") {
    const plan = getPlan(ref);
    if (!plan) return NextResponse.json({ error: "套餐不存在" }, { status: 404 });
    const order = await createOrder({
      userId: user.id,
      type: "membership",
      ref,
      title: `${plan.name}年费（${plan.months} 个月）`,
      amount: plan.price,
    });
    return NextResponse.json(order, { status: 201 });
  }

  return NextResponse.json({ error: "订单类型不合法" }, { status: 400 });
}
