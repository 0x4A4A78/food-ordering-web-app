-- =====================================================================
-- คำสั่ง SQL ที่หน้าเว็บจะเรียกใช้ (รันหลัง schema_027.sql)
-- เครื่องหมาย ? คือ placeholder ของ mysql2 ใน Next.js (Route Handler / Server Action)
-- เช่น  await db.execute('SELECT ... WHERE order_number = ?', [orderNumber])
-- อย่าต่อ string เอง เพื่อกัน SQL injection
-- =====================================================================


-- ---------------------------------------------------------------------
-- Customer A.1–A.2 : เมนูทั้งหมด / กรองตามหมวด
-- ---------------------------------------------------------------------

-- ปุ่มหมวดหมู่ (หน้าเว็บเติม "ทั้งหมด" ไว้หน้ารายการเอง)
SELECT category_id, category_name
FROM category_027_tb
ORDER BY sort_order, category_name;

-- เมนูทั้งหมด (หมวด "ทั้งหมด")
SELECT f.food_id     AS id,
       f.food_name   AS name,
       f.description AS detail,
       f.price,
       c.category_name AS category,
       f.image_url   AS photo
FROM food_027_tb f
JOIN category_027_tb c ON c.category_id = f.category_id
WHERE f.is_available = TRUE
ORDER BY c.sort_order, f.food_id;

-- เมนูเฉพาะหมวด เช่น 'ข้าว'
SELECT f.food_id AS id, f.food_name AS name, f.description AS detail,
       f.price, c.category_name AS category, f.image_url AS photo
FROM food_027_tb f
JOIN category_027_tb c ON c.category_id = f.category_id
WHERE f.is_available = TRUE
  AND c.category_name = ?
ORDER BY f.food_id;


-- ---------------------------------------------------------------------
-- Customer A.3–A.5 : ตะกร้าและยอดรวม
-- ตะกร้าอยู่ฝั่งเบราว์เซอร์ (state ใน page.tsx) ไม่ต้องเก็บในฐานข้อมูล
-- แต่ตอนยืนยันสั่งซื้อ เซิร์ฟเวอร์ต้องคำนวณราคาใหม่จากฐานข้อมูลเสมอ
-- ห้ามเชื่อราคาที่เบราว์เซอร์ส่งมา (ดูข้อ 3)
-- ---------------------------------------------------------------------


-- ---------------------------------------------------------------------
-- Customer A.6–A.8 : กรอกชื่อ → ยืนยัน → รับหมายเลขออเดอร์
-- รันทุกบรรทัดใน transaction เดียว (connection เดียวกัน)
-- ---------------------------------------------------------------------
START TRANSACTION;

-- 3.1 สร้างหัวออเดอร์ (ยอดรวมใส่ 0 ไว้ก่อน)
INSERT INTO order_027_tb (customer_name) VALUES (?);   -- [customerName.trim()]

-- 3.2 ตั้งหมายเลขออเดอร์จาก id ที่เพิ่งได้ → '027-042'
SET @new_order_id = LAST_INSERT_ID();
UPDATE order_027_tb
SET order_number = CONCAT('027-', LPAD(@new_order_id, 3, '0'))
WHERE order_id = @new_order_id;

-- 3.3 ใส่รายการอาหาร — รันหนึ่งครั้งต่อหนึ่งบรรทัดในตะกร้า
--     ชื่อและราคาดึงจากตารางเมนู ไม่ได้มาจากเบราว์เซอร์
--     ความเผ็ด / ไข่ / หมายเหตุ ตรวจกับรายการที่อนุญาตใน lib/options.ts ก่อน
--     ราคาไข่ (egg_price) มาจากเซิร์ฟเวอร์ ไม่ใช่จากเบราว์เซอร์
INSERT INTO order_item_027_tb (order_id, food_id, food_name, quantity, unit_price,
                               spice_level, egg_option, egg_price, note)
SELECT @new_order_id, f.food_id, f.food_name, ?, f.price,  -- [quantity]
       ?, ?, ?, ?                                          -- [spice, eggLabel|NULL, eggPrice, note|NULL]
FROM food_027_tb f
WHERE f.food_id = ? AND f.is_available = TRUE;             -- [foodId]
-- ถ้า affectedRows = 0 แปลว่าเมนูนั้นปิดขายแล้ว → ROLLBACK แล้วแจ้งลูกค้า

-- 3.4 คำนวณยอดรวมจากรายการจริง
UPDATE order_027_tb o
SET o.total_amount = (
  SELECT COALESCE(SUM(oi.quantity * (oi.unit_price + oi.egg_price)), 0)
  FROM order_item_027_tb oi
  WHERE oi.order_id = o.order_id
)
WHERE o.order_id = @new_order_id;

-- 3.5 ส่งหมายเลขออเดอร์กลับให้หน้าเว็บ
SELECT order_number FROM order_027_tb WHERE order_id = @new_order_id;

COMMIT;


-- ---------------------------------------------------------------------
-- Customer A.9 : ติดตามสถานะออเดอร์ของตนเอง (หน้า "คิวของฉัน")
-- ---------------------------------------------------------------------
SELECT order_number AS id,
       customer_name AS customer,
       items,
       total_amount AS total,
       status,
       order_time AS time
FROM order_summary_027_vw
WHERE order_number = ?;                                    -- ['027-041']


-- ---------------------------------------------------------------------
-- Vendor B.1–B.4 : ออเดอร์ทั้งหมด พร้อมเลข ชื่อ รายการ จำนวน ยอดรวม
-- หน้าเว็บนำไปแยกเป็น 4 คอลัมน์ตาม status เอง
-- ---------------------------------------------------------------------
SELECT order_number AS id,
       customer_name AS customer,
       items,
       total_amount AS total,
       status,
       order_time AS time
FROM order_summary_027_vw
WHERE DATE(created_at) = CURRENT_DATE                      -- เฉพาะวันนี้; ลบบรรทัดนี้ถ้าอยากเห็นทุกวัน
ORDER BY FIELD(status, 'Pending', 'Preparing', 'Ready', 'Completed'),
         created_at;

-- รายการอาหารแยกบรรทัดของออเดอร์หนึ่ง (ถ้าอยากแสดงเป็นตารางแทนข้อความ)
SELECT oi.food_name, oi.quantity, oi.unit_price,
       oi.spice_level, oi.egg_option, oi.egg_price, oi.note,
       oi.quantity * (oi.unit_price + oi.egg_price) AS line_total
FROM order_item_027_tb oi
JOIN order_027_tb o ON o.order_id = oi.order_id
WHERE o.order_number = ?
ORDER BY oi.order_item_id;


-- ---------------------------------------------------------------------
-- Vendor B.5–B.7 : เลื่อนสถานะทีละขั้น ห้ามข้าม ห้ามย้อน
-- เงื่อนไข WHERE status = <สถานะปัจจุบัน> ทำให้ข้ามขั้นไม่ได้
-- และถ้ากดซ้ำสองครั้ง ครั้งที่สองจะ affectedRows = 0 (ไม่เลื่อนเกิน)
-- ---------------------------------------------------------------------

-- B.5 Pending → Preparing
UPDATE order_027_tb SET status = 'Preparing'
WHERE order_number = ? AND status = 'Pending';

-- B.6 Preparing → Ready
UPDATE order_027_tb SET status = 'Ready'
WHERE order_number = ? AND status = 'Preparing';

-- B.7 Ready → Completed
UPDATE order_027_tb SET status = 'Completed'
WHERE order_number = ? AND status = 'Ready';

-- หรือใช้คำสั่งเดียวสำหรับปุ่ม "เลื่อนสถานะ" (ตรงกับ advanceOrder() ใน page.tsx)
UPDATE order_027_tb
SET status = CASE status
               WHEN 'Pending'   THEN 'Preparing'
               WHEN 'Preparing' THEN 'Ready'
               WHEN 'Ready'     THEN 'Completed'
             END
WHERE order_number = ?
  AND status IN ('Pending', 'Preparing', 'Ready');
-- affectedRows = 0 → ออเดอร์ไม่มีอยู่ หรือ Completed ไปแล้ว


-- ---------------------------------------------------------------------
-- Vendor B.8 : จำนวนออเดอร์แต่ละสถานะ (ได้ครบ 4 สถานะ แม้บางสถานะเป็น 0)
-- ---------------------------------------------------------------------
SELECT s.status, COUNT(o.order_id) AS order_count
FROM (
  SELECT 'Pending' AS status, 1 AS pos UNION ALL
  SELECT 'Preparing', 2 UNION ALL
  SELECT 'Ready', 3 UNION ALL
  SELECT 'Completed', 4
) s
LEFT JOIN order_027_tb o
  ON o.status = s.status
 AND DATE(o.created_at) = CURRENT_DATE
GROUP BY s.status, s.pos
ORDER BY s.pos;

-- ตัวเลข "กำลังรอรับอาหาร" บนหัวหน้าร้าน = ทุกสถานะที่ยังไม่ Completed
SELECT COUNT(*) AS waiting
FROM order_027_tb
WHERE status <> 'Completed'
  AND DATE(created_at) = CURRENT_DATE;
