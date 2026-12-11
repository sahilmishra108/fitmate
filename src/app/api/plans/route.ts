import { db } from "@/lib/db";
import { getDbUserId } from "@/lib/current-user";
import { NextResponse } from "next/server";
import { RowDataPacket, ResultSetHeader } from "mysql2";

const unauthorized = () => NextResponse.json({ error: "Sign in required" }, { status: 401 });

// List the signed-in user's plans, newest first.
export async function GET() {
  try {
    const userId = await getDbUserId();
    if (!userId) return unauthorized();

    const [plans] = await db.query<RowDataPacket[]>(
      "SELECT id, name, workout_plan, diet_plan, is_active, created_at FROM plans WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );
    return NextResponse.json(plans);
  } catch (error) {
    console.error("Error fetching plans:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Save a new plan for the signed-in user and make it the active one.
export async function POST(req: Request) {
  try {
    const userId = await getDbUserId();
    if (!userId) return unauthorized();

    const { name, workoutPlan, dietPlan } = await req.json();
    if (!name || !workoutPlan || !dietPlan) {
      return NextResponse.json({ error: "Missing plan fields" }, { status: 400 });
    }

    await db.query("UPDATE plans SET is_active = FALSE WHERE user_id = ?", [userId]);
    const [result] = await db.query<ResultSetHeader>(
      "INSERT INTO plans (user_id, name, workout_plan, diet_plan, is_active) VALUES (?, ?, ?, ?, TRUE)",
      [userId, String(name).slice(0, 255), JSON.stringify(workoutPlan), JSON.stringify(dietPlan)]
    );

    return NextResponse.json({ planId: result.insertId });
  } catch (error) {
    console.error("Error creating plan:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Make one of the signed-in user's plans the active one.
export async function PATCH(req: Request) {
  try {
    const userId = await getDbUserId();
    if (!userId) return unauthorized();

    const { id } = await req.json();
    const [owned] = await db.query<RowDataPacket[]>(
      "SELECT id FROM plans WHERE id = ? AND user_id = ?",
      [id, userId]
    );
    if (owned.length === 0) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    await db.query("UPDATE plans SET is_active = (id = ?) WHERE user_id = ?", [id, userId]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error activating plan:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
