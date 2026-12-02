import { connection } from "next/server";
import { createOrder, getOrders, OrderError } from "@/lib/orders";
import { defaultSpice, findEgg, isSpiceLevel, NOTE_MAX, type EggId } from "@/lib/options";
import type { OrderLineInput } from "@/lib/types";

// GET /api/orders → ออเดอร์สำหรับหน้าร้าน
export async function GET() {
  await connection();
  try {
    return Response.json({ orders: await getOrders() });
  } catch (error) {
    console.error("GET /api/orders", error);
    return Response.json({ error: "โหลดออเดอร์ไม่สำเร็จ" }, { status: 500 });
  }
}

// POST /api/orders  { customerName, items: [{ foodId, quantity, spice, egg, note }] } → { order }
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const customerName = typeof body?.customerName === "string" ? body.customerName.trim() : "";
  const rawItems: unknown[] = Array.isArray(body?.items) ? body.items : [];

  // ตรวจทุกบรรทัด แล้วรวมบรรทัดที่เป็นเมนูเดียวกันและตัวเลือกเหมือนกัน
  const merged = new Map<string, OrderLineInput>();
  for (const raw of rawItems) {
    const line = raw as { foodId?: unknown; quantity?: unknown; spice?: unknown; egg?: unknown; note?: unknown };
    const foodId = Number(line?.foodId);
    const quantity = Number(line?.quantity);
    const spice = line?.spice ?? defaultSpice;
    const egg = line?.egg ?? "none";
    const note = typeof line?.note === "string" ? line.note.trim().replace(/\s+/g, " ") : "";
    if (!Number.isInteger(foodId) || foodId <= 0 || !Number.isInteger(quantity) || quantity <= 0 || quantity > 99) {
      return Response.json({ error: "รายการในตะกร้าไม่ถูกต้อง" }, { status: 400 });
    }
    if (!isSpiceLevel(spice) || !findEgg(egg)) return Response.json({ error: "ตัวเลือกอาหารไม่ถูกต้อง" }, { status: 400 });
    if (note.length > NOTE_MAX) return Response.json({ error: `หมายเหตุยาวได้ไม่เกิน ${NOTE_MAX} ตัวอักษร` }, { status: 400 });
    const key = JSON.stringify([foodId, spice, egg, note]);
    const existing = merged.get(key);
    if (existing) existing.quantity += quantity;
    else merged.set(key, { foodId, quantity, spice, egg: egg as EggId, note });
  }
  const items = [...merged.values()];
  if (items.some((item) => item.quantity > 99)) return Response.json({ error: "สั่งเมนูเดียวกันได้ไม่เกิน 99 จาน" }, { status: 400 });

  if (!customerName || customerName.length > 100) {
    return Response.json({ error: "กรอกชื่อ 1–100 ตัวอักษร" }, { status: 400 });
  }
  if (!items.length || items.length > 50) {
    return Response.json({ error: "ตะกร้ายังว่างอยู่" }, { status: 400 });
  }

  try {
    const order = await createOrder(customerName, items);
    return Response.json({ order }, { status: 201 });
  } catch (error) {
    if (error instanceof OrderError) return Response.json({ error: error.message }, { status: error.status });
    console.error("POST /api/orders", error);
    return Response.json({ error: "สั่งอาหารไม่สำเร็จ ลองอีกครั้ง" }, { status: 500 });
  }
}
