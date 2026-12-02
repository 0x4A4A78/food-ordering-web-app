import { connection, type NextRequest } from "next/server";
import { advanceOrder, getOrder, OrderError } from "@/lib/orders";
import { statusOrder, type Status } from "@/lib/types";

// GET /api/orders/027-041 → { order }
export async function GET(_request: NextRequest, ctx: RouteContext<"/api/orders/[orderNumber]">) {
  await connection();
  const { orderNumber } = await ctx.params;
  try {
    const order = await getOrder(orderNumber.trim().toUpperCase());
    if (!order) return Response.json({ error: "ไม่พบหมายเลขนี้" }, { status: 404 });
    return Response.json({ order });
  } catch (error) {
    console.error("GET /api/orders/[orderNumber]", error);
    return Response.json({ error: "โหลดออเดอร์ไม่สำเร็จ" }, { status: 500 });
  }
}

// PATCH /api/orders/027-041  { from: "Pending" } → เลื่อนไปขั้นถัดไปหนึ่งขั้น
export async function PATCH(request: NextRequest, ctx: RouteContext<"/api/orders/[orderNumber]">) {
  const { orderNumber } = await ctx.params;
  const body = await request.json().catch(() => null);
  const from = body?.from as Status;
  if (!statusOrder.includes(from)) return Response.json({ error: "สถานะไม่ถูกต้อง" }, { status: 400 });

  try {
    return Response.json({ order: await advanceOrder(orderNumber, from) });
  } catch (error) {
    if (error instanceof OrderError) return Response.json({ error: error.message }, { status: error.status });
    console.error("PATCH /api/orders/[orderNumber]", error);
    return Response.json({ error: "เปลี่ยนสถานะไม่สำเร็จ" }, { status: 500 });
  }
}
