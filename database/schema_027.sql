-- =====================================================================
-- Food Ordering Web Application — ฐานข้อมูล (รหัส 027)
-- ใช้ได้กับ MySQL 8.0.16+ และ MariaDB 10.4+
-- ตารางทุกตารางลงท้ายด้วย _027_tb ตามข้อกำหนดของ Mini Project
--
-- ลำดับการรัน: รันทั้งไฟล์ครั้งเดียวบนฐาน u231198616_sau_db
-- ไฟล์นี้รันซ้ำได้ (CREATE ... IF NOT EXISTS + seed แบบไม่ซ้ำ)
-- ถ้าเคยรันไฟล์เวอร์ชันเก่าไปแล้ว ให้เปิดบล็อก DROP ด้านล่างก่อน
-- =====================================================================

SET NAMES utf8mb4;

-- ---------------------------------------------------------------------
-- (ตัวเลือก) ลบตารางเดิมทั้งหมดเพื่อสร้างใหม่ — ข้อมูลออเดอร์จะหายหมด
-- ลบตารางลูกก่อนตารางแม่ เพราะมี foreign key
-- ---------------------------------------------------------------------
-- DROP VIEW  IF EXISTS order_summary_027_vw;
-- DROP TABLE IF EXISTS order_item_027_tb;
-- DROP TABLE IF EXISTS order_027_tb;
-- DROP TABLE IF EXISTS food_027_tb;
-- DROP TABLE IF EXISTS category_027_tb;

-- ---------------------------------------------------------------------
-- 1) หมวดหมู่อาหาร — ใช้กับปุ่มกรอง ข้าว / เส้น / แกง (Customer A.2)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS category_027_tb (
  category_id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category_name VARCHAR(80)  NOT NULL,
  sort_order    INT UNSIGNED NOT NULL DEFAULT 0,
  CONSTRAINT uq_category_027_name UNIQUE (category_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 2) เมนูอาหาร — ชื่อ รายละเอียด ราคา รูป (Customer A.1)
--    ตรงกับ type MenuItem ใน app/page.tsx: id, name, detail, price, category, photo
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS food_027_tb (
  food_id      INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category_id  INT UNSIGNED  NOT NULL,
  food_name    VARCHAR(120)  NOT NULL,
  description  VARCHAR(255)  NULL,
  price        DECIMAL(10,2) NOT NULL,
  image_url    VARCHAR(500)  NULL,
  is_available BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_food_027_name     UNIQUE (food_name),
  CONSTRAINT chk_food_027_price   CHECK (price >= 0),
  CONSTRAINT fk_food_027_category FOREIGN KEY (category_id)
    REFERENCES category_027_tb (category_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 3) ออเดอร์ — หมายเลขออเดอร์ ชื่อลูกค้า สถานะ ยอดรวม
--    ตรงกับ type Order ใน app/page.tsx: id(=order_number), customer, total, status, time
--
--    order_number รูปแบบ '027-042' = '027-' + order_id 3 หลัก
--    ปล่อยเป็น NULL ได้ชั่วคราวระหว่าง INSERT แล้ว UPDATE ทันทีใน transaction เดียวกัน
--    (ดู queries_027.sql ข้อ 3) — ทำให้เลขไม่ชนกันแม้มีลูกค้าสั่งพร้อมกัน
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS order_027_tb (
  order_id      INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_number  VARCHAR(20)   NULL,
  customer_name VARCHAR(100)  NOT NULL,
  status        ENUM('Pending','Preparing','Ready','Completed') NOT NULL DEFAULT 'Pending',
  total_amount  DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_order_027_number UNIQUE (order_number),
  CONSTRAINT chk_order_027_total CHECK (total_amount >= 0),
  CONSTRAINT chk_order_027_name  CHECK (CHAR_LENGTH(TRIM(customer_name)) > 0),
  INDEX idx_order_027_status_created (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 4) รายการอาหารในออเดอร์ — อาหาร จำนวน ราคา (Vendor B.3)
--    เก็บ food_name และ unit_price ณ เวลาสั่งไว้ด้วย
--    ถ้าร้านแก้ชื่อหรือราคาเมนูภายหลัง ออเดอร์เก่ายังแสดงถูกต้อง
--    ตัวเลือกต่อจาน: ระดับความเผ็ด ไข่ (ราคาไข่เก็บแยกใน egg_price) และหมายเหตุ
--    เมนูเดียวกันแต่ตัวเลือกต่างกันเป็นคนละบรรทัด จึงไม่มี UNIQUE (order_id, food_id)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS order_item_027_tb (
  order_item_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id      INT UNSIGNED  NOT NULL,
  food_id       INT UNSIGNED  NOT NULL,
  food_name     VARCHAR(120)  NOT NULL,
  quantity      INT UNSIGNED  NOT NULL DEFAULT 1,
  unit_price    DECIMAL(10,2) NOT NULL,
  spice_level   VARCHAR(20)   NOT NULL DEFAULT 'เผ็ดกลาง',
  egg_option    VARCHAR(20)   NULL,
  egg_price     DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  note          VARCHAR(100)  NULL,
  INDEX idx_order_item_027_order (order_id),
  CONSTRAINT chk_order_item_027_qty CHECK (quantity > 0),
  CONSTRAINT chk_order_item_027_price CHECK (unit_price >= 0),
  CONSTRAINT chk_order_item_027_egg CHECK (egg_price >= 0),
  CONSTRAINT fk_order_item_027_order FOREIGN KEY (order_id)
    REFERENCES order_027_tb (order_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_order_item_027_food FOREIGN KEY (food_id)
    REFERENCES food_027_tb (food_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 5) View สำหรับหน้า "คิวของฉัน" และ "หน้าร้าน"
--    คืนค่าหน้าตาเดียวกับ type Order ในหน้าเว็บ — items เป็นข้อความ
--    หนึ่งบรรทัดต่อหนึ่งจาน เช่น 'กะเพราหมูกรอบ × 1 (เผ็ดมาก · ไข่ดาว · ไม่ใส่ถั่วฝักยาว)'
-- ---------------------------------------------------------------------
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

-- =====================================================================
-- ข้อมูลตัวอย่าง — ตรงกับเมนูและออเดอร์ตัวอย่างใน app/page.tsx
-- ใช้ INSERT IGNORE + คีย์ที่กำหนดเอง จึงรันซ้ำแล้วไม่เกิดแถวซ้ำ
-- =====================================================================

INSERT IGNORE INTO category_027_tb (category_id, category_name, sort_order) VALUES
(1, 'ข้าว', 1),
(2, 'เส้น', 2),
(3, 'แกง', 3);

INSERT IGNORE INTO food_027_tb (food_id, category_id, food_name, description, price, image_url) VALUES
(1, 1, 'กะเพราหมูสับไข่ดาว', 'กะเพราสด พริกแห้ง ไข่ดาวขอบกรอบ',     65.00, '/food-menu.jpg'),
(2, 2, 'ผัดไทยกุ้งสด',       'เส้นเหนียวนุ่ม กุ้งสด ถั่วคั่วหอม',      75.00, '/food-menu.jpg'),
(3, 3, 'แกงเขียวหวานไก่',    'กะทิสด มะเขือเปราะ เสิร์ฟพร้อมข้าว',    70.00, '/food-menu.jpg'),
(4, 1, 'กะเพราหมูกรอบ',      'หมูกรอบชิ้นโต ผัดพริกกระเทียม',         80.00, '/food-menu.jpg');

-- ออเดอร์ตัวอย่าง 027-038 ถึง 027-041 (หนึ่งออเดอร์ต่อหนึ่งสถานะ ให้หน้าร้านมีของแสดงทุกคอลัมน์)
-- หลังจากนี้ AUTO_INCREMENT จะเดินต่อที่ 42 → ออเดอร์ใหม่ได้เลข 027-042
INSERT IGNORE INTO order_027_tb (order_id, order_number, customer_name, status, total_amount, created_at) VALUES
(38, '027-038', 'บีม',  'Completed',  80.00, TIMESTAMP(CURRENT_DATE, '11:43:00')),
(39, '027-039', 'มิน',  'Ready',     140.00, TIMESTAMP(CURRENT_DATE, '11:51:00')),
(40, '027-040', 'นนท์', 'Preparing', 155.00, TIMESTAMP(CURRENT_DATE, '11:58:00')),
(41, '027-041', 'พลอย', 'Pending',    65.00, TIMESTAMP(CURRENT_DATE, '12:04:00'));

INSERT IGNORE INTO order_item_027_tb (order_id, food_id, food_name, quantity, unit_price) VALUES
(38, 4, 'กะเพราหมูกรอบ',      1, 80.00),
(39, 3, 'แกงเขียวหวานไก่',    2, 70.00),
(40, 2, 'ผัดไทยกุ้งสด',       1, 75.00),
(40, 4, 'กะเพราหมูกรอบ',      1, 80.00),
(41, 1, 'กะเพราหมูสับไข่ดาว', 1, 65.00);
