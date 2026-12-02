import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { db } from "./db";
import type { MenuItem, Order, OrderLineInput, Status } from "./types";
import { findEgg } from "./options";

const orderColumns = `
  order_number  AS id,
  customer_name AS customer,
  COALESCE(items, '') AS items,
  total_amount  AS total,
  status,
  order_time    AS time,
  DATE_FORMAT(created_at, '%Y-%m-%dT%H:%i:%s+07:00') AS createdAt`; // เวลาไทย (pool ตั้ง time_zone +07:00)

const nextStatus: Record<Status, Status | null> = {
  Pending: "Preparing",
  Preparing: "Ready",
  Ready: "Completed",
  Completed: null,
};

export class OrderError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

// Customer A.1–A.2 : เมนูและหมวดหมู่
export async function getMenu(): Promise<{ categories: string[]; menu: MenuItem[] }> {
  const [categoryRows] = await db.query<RowDataPacket[]>(
    "SELECT category_name FROM category_027_tb ORDER BY sort_order, category_name",
  );
  const [menuRows] = await db.query<RowDataPacket[]>(
    `SELECT f.food_id AS id, f.food_name AS name, COALESCE(f.description, '') AS detail,
            f.price, c.category_name AS category, f.image_url AS photo
     FROM food_027_tb f
     JOIN category_027_tb c ON c.category_id = f.category_id
     WHERE f.is_available = TRUE
     ORDER BY c.sort_order, f.food_id`,
  );
  return {
    categories: categoryRows.map((row) => row.category_name as string),
    menu: menuRows as MenuItem[],
  };
}

// Vendor B.1–B.4 : ออเดอร์ที่ยังไม่เสร็จทั้งหมด + ออเดอร์ที่เสร็จแล้วของวันนี้
export async function getOrders(): Promise<Order[]> {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT ${orderColumns}
     FROM order_summary_027_vw
     WHERE status <> 'Completed' OR DATE(created_at) = CURRENT_DATE
     ORDER BY created_at DESC, order_id DESC`,
  );
  return rows as Order[];
}

// Customer A.9 : ติดตามออเดอร์ของตัวเอง
export async function getOrder(orderNumber: string): Promise<Order | null> {
  const [rows] = await db.execute<RowDataPacket[]>(
    `SELECT ${orderColumns} FROM order_summary_027_vw WHERE order_number = ?`,
    [orderNumber],
  );
  return (rows[0] as Order | undefined) ?? null;
}

// Customer A.6–A.8 : ยืนยันคำสั่งซื้อและรับหมายเลขออเดอร์
// ราคาและชื่ออาหารดึงจากฐานข้อมูลเสมอ ไม่ใช้ราคาที่เบราว์เซอร์ส่งมา
export async function createOrder(customerName: string, items: OrderLineInput[]): Promise<Order> {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const [inserted] = await connection.execute<ResultSetHeader>(
      "INSERT INTO order_027_tb (customer_name) VALUES (?)",
      [customerName],
    );
    const orderId = inserted.insertId;
    await connection.execute(
      "UPDATE order_027_tb SET order_number = CONCAT('027-', LPAD(order_id, 3, '0')) WHERE order_id = ?",
      [orderId],
    );

    for (const item of items) {
      const egg = findEgg(item.egg); // ราคาไข่จากเซิร์ฟเวอร์เท่านั้น
      const [result] = await connection.execute<ResultSetHeader>(
        `INSERT INTO order_item_027_tb (order_id, food_id, food_name, quantity, unit_price,
                                        spice_level, egg_option, egg_price, note)
         SELECT ?, f.food_id, f.food_name, ?, f.price, ?, ?, ?, ?
         FROM food_027_tb f
         WHERE f.food_id = ? AND f.is_available = TRUE`,
        [orderId, item.quantity, item.spice, egg && egg.id !== "none" ? egg.label : null, egg?.price ?? 0, item.note || null, item.foodId],
      );
      if (result.affectedRows === 0) throw new OrderError("มีเมนูในตะกร้าที่ปิดขายแล้ว ลองโหลดเมนูใหม่อีกครั้ง", 409);
    }

    await connection.execute(
      `UPDATE order_027_tb o
       SET o.total_amount = (SELECT COALESCE(SUM(oi.quantity * (oi.unit_price + oi.egg_price)), 0)
                             FROM order_item_027_tb oi WHERE oi.order_id = o.order_id)
       WHERE o.order_id = ?`,
      [orderId],
    );

    const [rows] = await connection.execute<RowDataPacket[]>(
      `SELECT ${orderColumns} FROM order_summary_027_vw WHERE order_id = ?`,
      [orderId],
    );
    await connection.commit();
    return rows[0] as Order;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

// Vendor B.5–B.7 : เลื่อนสถานะทีละขั้น
// WHERE status = <สถานะเดิม> ทำให้ข้ามขั้นหรือย้อนไม่ได้ แม้มีสองเครื่องกดพร้อมกัน
export async function advanceOrder(orderNumber: string, from: Status): Promise<Order> {
  const to = nextStatus[from];
  if (!to) throw new OrderError("ออเดอร์นี้ส่งมอบแล้ว", 409);
  const [result] = await db.execute<ResultSetHeader>(
    "UPDATE order_027_tb SET status = ? WHERE order_number = ? AND status = ?",
    [to, orderNumber, from],
  );
  const order = await getOrder(orderNumber);
  if (!order) throw new OrderError("ไม่พบออเดอร์นี้", 404);
  if (result.affectedRows === 0) throw new OrderError("สถานะออเดอร์เปลี่ยนไปแล้ว หน้าจอจะอัปเดตให้", 409);
  return order;
}
