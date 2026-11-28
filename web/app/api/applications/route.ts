import { NextResponse } from "next/server";
import { listApplications } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || "";
  return NextResponse.json(await listApplications(status));
}
