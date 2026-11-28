import { NextResponse } from "next/server";
import { listArticles } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") || "";
  const q = (searchParams.get("q") || "").trim();

  const rows = (await listArticles(category, q)).map((a) => ({
    id: a.id,
    slug: a.slug,
    title: a.title,
    category: a.category,
    date: a.date,
    excerpt: a.excerpt,
    featured: Number(a.featured) === 1,
    cover_url: a.cover_url ?? null,
    status: a.status,
  }));
  return NextResponse.json(rows);
}
