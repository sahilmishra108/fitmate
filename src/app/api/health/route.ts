import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Reports whether the database is reachable.
export async function GET() {
  try {
    await db.query("SELECT 1");
    return NextResponse.json({ status: "ok", database: "connected" });
  } catch (error) {
    return NextResponse.json(
      { status: "error", database: (error as Error).message },
      { status: 503 }
    );
  }
}
