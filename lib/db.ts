import mysql from "mysql2/promise";

// ใช้ได้เฉพาะฝั่งเซิร์ฟเวอร์ (Route Handler) ห้าม import จาก component ที่มี "use client"
// เก็บ pool ไว้บน globalThis เพื่อไม่ให้ hot reload ตอน dev เปิด connection ใหม่ซ้ำเรื่อย ๆ
const globalForDb = globalThis as unknown as { pool027?: mysql.Pool };

function createPool() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    charset: "utf8mb4",
    connectionLimit: 5,
    decimalNumbers: true,
  });
  // ให้ CURRENT_DATE และเวลาออเดอร์เป็นเวลาไทย ไม่ว่าเซิร์ฟเวอร์ฐานข้อมูลจะตั้งโซนเวลาไว้แบบไหน
  pool.pool.on("connection", (connection) => {
    connection.query("SET time_zone = '+07:00'");
  });
  return pool;
}

export const db = globalForDb.pool027 ?? createPool();

if (process.env.NODE_ENV !== "production") globalForDb.pool027 = db;
