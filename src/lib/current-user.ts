import { auth, currentUser } from "@clerk/nextjs/server";
import { RowDataPacket, ResultSetHeader } from "mysql2";
import { db } from "@/lib/db";

/**
 * Returns the database id of the signed-in user, creating or refreshing their
 * row from Clerk on the way. Returns null when nobody is signed in.
 */
export async function getDbUserId(): Promise<number | null> {
  const { userId } = await auth();
  if (!userId) return null;

  const [rows] = await db.query<RowDataPacket[]>(
    "SELECT id FROM users WHERE clerk_id = ?",
    [userId]
  );
  if (rows.length > 0) return rows[0].id as number;

  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress ?? "";
  const name =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    user?.username ||
    email.split("@")[0] ||
    "FitMate user";

  const [result] = await db.query<ResultSetHeader>(
    "INSERT INTO users (clerk_id, name, email, image) VALUES (?, ?, ?, ?)",
    [userId, name, email, user?.imageUrl ?? null]
  );
  return result.insertId;
}
