import { NextResponse } from "next/server";
import { listMembers, mode } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const members = await listMembers();
    return NextResponse.json({
      ok: true,
      db: mode,
      members: members.length,
      hasDatabaseUrl: !!process.env.DATABASE_URL || !!process.env.POSTGRES_URL || !!process.env.STORAGE_URL,
    });
  } catch (e) {
    return NextResponse.json(
      { ok: false, db: mode, error: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    );
  }
}
