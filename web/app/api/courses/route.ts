import { NextResponse } from "next/server";
import { listCourses } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") || "";
  const q = (searchParams.get("q") || "").trim();
  let list = await listCourses(category);
  if (q) list = list.filter((c) => String(c.title).includes(q) || String(c.teacher).includes(q));
  return NextResponse.json(list);
}
