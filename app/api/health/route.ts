import { connection } from "next/server";
import { db } from "@/lib/db";

// GET /api/health → ตรวจว่าตั้งค่า env ครบไหม และต่อฐานข้อมูลได้หรือเปล่า
// ไม่ส่งค่าจริงของ env หรือรหัสผ่านออกไป ส่งแค่ว่ามี/ไม่มี และรหัส error ของ MySQL
export async function GET() {
  await connection();
  const env = Object.fromEntries(
    ["DB_HOST", "DB_PORT", "DB_USER", "DB_PASSWORD", "DB_NAME"].map((key) => [key, Boolean(process.env[key])]),
  );
  try {
    await db.query("SELECT 1");
    return Response.json({ env, db: "ok" });
  } catch (error) {
    const { code, errno } = error as { code?: string; errno?: number };
    return Response.json({ env, db: "error", code: code ?? "UNKNOWN", errno: errno ?? null }, { status: 503 });
  }
}
