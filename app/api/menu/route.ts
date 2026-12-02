import { connection } from "next/server";
import { getMenu } from "@/lib/orders";

// GET /api/menu → { categories, menu }
export async function GET() {
  await connection(); // ดึงจากฐานข้อมูลทุกครั้งที่มีคนเปิด ไม่ prerender ตอน build
  try {
    return Response.json(await getMenu());
  } catch (error) {
    console.error("GET /api/menu", error);
    return Response.json({ error: "โหลดเมนูไม่สำเร็จ" }, { status: 500 });
  }
}
