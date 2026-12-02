-- =====================================================================
-- เพิ่มตัวเลือกต่อจาน (ความเผ็ด / ไข่ / หมายเหตุ) ให้ฐานข้อมูลที่รัน schema_027.sql เวอร์ชันเก่าไปแล้ว
-- รันครั้งเดียว ถ้าสร้างฐานใหม่จาก schema_027.sql ล่าสุดไม่ต้องรันไฟล์นี้
-- =====================================================================

SET NAMES utf8mb4;

-- 1) เพิ่มคอลัมน์ตัวเลือก และ index ของ order_id (foreign key ต้องมี index ก่อนลบ UNIQUE เดิม)
ALTER TABLE order_item_027_tb
  ADD COLUMN spice_level VARCHAR(20)   NOT NULL DEFAULT 'เผ็ดกลาง' AFTER unit_price,
  ADD COLUMN egg_option  VARCHAR(20)   NULL                        AFTER spice_level,
  ADD COLUMN egg_price   DECIMAL(10,2) NOT NULL DEFAULT 0.00       AFTER egg_option,
  ADD COLUMN note        VARCHAR(100)  NULL                        AFTER egg_price,
  ADD INDEX idx_order_item_027_order (order_id),
  ADD CONSTRAINT chk_order_item_027_egg CHECK (egg_price >= 0);

-- 2) เมนูเดียวกันสั่งได้หลายบรรทัดถ้าตัวเลือกต่างกัน
ALTER TABLE order_item_027_tb DROP INDEX uq_order_item_027_food;

-- 3) View แสดงตัวเลือกในรายการอาหาร หนึ่งบรรทัดต่อหนึ่งจาน
CREATE OR REPLACE VIEW order_summary_027_vw AS
SELECT
  o.order_id,
  o.order_number,
  o.customer_name,
  o.status,
  o.total_amount,
  DATE_FORMAT(o.created_at, '%H:%i') AS order_time,
  o.created_at,
  o.updated_at,
  COALESCE(SUM(oi.quantity), 0) AS item_count,
  GROUP_CONCAT(CONCAT(oi.food_name, ' × ', oi.quantity, ' (',
                      CONCAT_WS(' · ', oi.spice_level, oi.egg_option, NULLIF(oi.note, '')), ')')
               ORDER BY oi.order_item_id SEPARATOR '\n') AS items
FROM order_027_tb o
LEFT JOIN order_item_027_tb oi ON oi.order_id = o.order_id
GROUP BY o.order_id, o.order_number, o.customer_name, o.status,
         o.total_amount, o.created_at, o.updated_at;
