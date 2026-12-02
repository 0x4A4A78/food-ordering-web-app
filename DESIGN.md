---
name: ครัวหน้าซอย
description: เว็บสั่งอาหารตามสั่งและติดตามคิวของร้านเล็กในชุมชน
colors:
  leaf: "#2f6b52"
  leaf-deep: "#204b3a"
  mint: "#dcefe4"
  butter: "#f6c95f"
  coral: "#b9473e"
  coral-deep: "#96362f"
  rose: "#f9dedb"
  canvas: "#f8fbf6"
  surface: "#ffffff"
  ink: "#23352d"
  muted: "#5f6e67"
  line: "#dbe6df"
typography:
  display:
    fontFamily: "Mali, var(--font-display), cursive"
    fontSize: "clamp(45px, 6vw, 76px)"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Mali, var(--font-display), cursive"
    fontSize: "30px"
    fontWeight: 500
    lineHeight: 1.2
  title:
    fontFamily: "Noto Sans Thai, var(--font-body), sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: 1.35
  body:
    fontFamily: "Noto Sans Thai, var(--font-body), sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Noto Sans Thai, var(--font-body), sans-serif"
    fontSize: "13px"
    fontWeight: 800
    lineHeight: 1.4
  queue-number:
    fontFamily: "Mali, var(--font-display), cursive"
    fontSize: "clamp(56px, 5vw, 76px)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
rounded:
  sm: "10px"
  md: "16px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "14px"
  md: "24px"
  lg: "32px"
  xl: "56px"
components:
  button-primary:
    backgroundColor: "{colors.leaf}"
    textColor: "{colors.surface}"
    rounded: "{rounded.sm}"
    height: "46px"
    padding: "0 20px"
  button-primary-hover:
    backgroundColor: "{colors.leaf-deep}"
  button-checkout:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.surface}"
    rounded: "{rounded.sm}"
    height: "50px"
  button-checkout-hover:
    backgroundColor: "{colors.coral-deep}"
  button-add:
    backgroundColor: "{colors.rose}"
    textColor: "#8f302a"
    rounded: "{rounded.sm}"
    height: "44px"
  chip-filter:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.muted}"
    rounded: "{rounded.pill}"
    height: "44px"
    padding: "0 17px"
  chip-filter-selected:
    backgroundColor: "{colors.leaf}"
    textColor: "{colors.surface}"
  chip-option:
    backgroundColor: "{colors.mint}"
    textColor: "{colors.leaf-deep}"
    rounded: "{rounded.pill}"
    padding: "1px 10px"
  input-text:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: "48px"
    padding: "0 14px"
  nav-item-active:
    backgroundColor: "{colors.mint}"
    textColor: "{colors.leaf-deep}"
    rounded: "{rounded.sm}"
    height: "46px"
  queue-ticket:
    backgroundColor: "{colors.butter}"
    textColor: "{colors.leaf-deep}"
    typography: "{typography.queue-number}"
  ready-ticket:
    backgroundColor: "{colors.leaf-deep}"
    textColor: "{colors.butter}"
    rounded: "{rounded.md}"
    typography: "{typography.queue-number}"
  order-slip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "20px 22px"
---

# Design System: ครัวหน้าซอย

## Overview

**Creative North Star: "ใบคิวที่เป็นมิตร" (The Friendly Queue Slip)**

ทั้งระบบมีบุคลิกเหมือนใบคิวของร้านอาหารตามสั่งในซอย ไม่ใช่แอปเดลิเวอรีขนาดใหญ่ ลูกค้าต้องรู้ภายในไม่กี่วินาทีว่าต้องทำอะไรต่อ และอาหารอยู่ขั้นไหนแล้ว ส่วนคนในร้านต้องเห็นว่าต้องทำจานไหนก่อน ความน่ารักอยู่ในตัวอักษร Mali ที่เหมือนเขียนมือบนใบสั่ง กับใบคิวสีเหลืองขอบฉีก ส่วนที่เหลือเรียบ ชัด และกดง่าย

ความหนาแน่นแบ่งตามหน้า หน้าเมนูโปร่ง มีรูปอาหารนำ หน้าคิวของฉันใช้ใบคิวใบเดียวขนาดใหญ่ ส่วนหน้าร้านแบ่งจอเป็นสองโลก ซ้ายเป็นคิวในครัวที่อ่านรายละเอียดได้ ขวาเป็นกระดานเรียกลูกค้าสีเขียวเข้มที่อ่านได้จากระยะไกล

**Key Characteristics:**
- พื้นเขียวขาว (#f8fbf6) ไม่ใช่ครีม ทำให้ทั้งระบบสดและสะอาด
- เขียวใบไม้เป็นแบรนด์และปุ่มหลัก ปะการังใช้กับตะกร้า เลขออเดอร์ และสิ่งที่ต้องตอบสนอง เหลืองเนยใช้กับเลขคิวเท่านั้น
- Mali ใช้กับพาดหัวและตัวเลขคิว ข้อความใช้งานทั้งหมดใช้ Noto Sans Thai
- ทุกจุดที่กดได้สูงอย่างน้อย 44px
- สถานะบอกด้วยสีและคำเสมอ ไม่ใช้สีอย่างเดียว

## Colors

ชุดสีของร้านอาหารสด: เขียวใบไม้เป็นโครง ปะการังเป็นตัวกระตุ้น เหลืองเนยเป็นจุดโฟกัส บนพื้นเขียวขาว

### Primary
- **เขียวใบไม้ (Leaf)**: แบรนด์ ปุ่มหลัก ปุ่มกรองที่เลือกอยู่ แถบหัวการ์ดหน้าแรก และปุ่ม "เริ่มทำ" ในหน้าร้าน
- **เขียวใบไม้เข้ม (Leaf Deep)**: hover ของปุ่มหลัก ตัวอักษรบนพื้นมินต์ และพื้นแผง "เรียกรับอาหาร" ในหน้าร้าน

### Secondary
- **ปะการัง (Coral)**: โลโก้ ปุ่มยืนยันสั่งซื้อ ตัวนับตะกร้า เลขออเดอร์บนใบสั่ง และปุ่ม "ส่งมอบแล้ว" ค่าสีเข้มกว่า #ed6b5f ใน DESIGN.md เดิม เพื่อให้ตัวอักษรขาวอ่านได้ตามเกณฑ์ contrast
- **ปะการังเข้ม (Coral Deep)**: hover ของปุ่มปะการัง
- **ชมพูกุหลาบ (Rose)**: พื้นปุ่ม "เพิ่ม" ป้ายเตือนรอนาน และข้อความผิดพลาด

### Tertiary
- **เหลืองเนย (Butter)**: ใบคิว เลขคิวพร้อมรับ ป้าย "กำลังทำ" วงรีเวลารอ และวงแหวนโฟกัส

### Neutral
- **พื้นเขียวขาว (Canvas)**: พื้นหลังหน้า
- **ขาว (Surface)**: การ์ดอาหาร ตะกร้า ใบสั่ง และช่องกรอก
- **หมึกเขียว (Ink)**: ข้อความหลักทั้งหมด และปุ่ม "ทำเสร็จแล้ว"
- **เทาเขียว (Muted)**: ข้อความรอง เวลา และคำอธิบาย
- **เส้นมินต์ (Line)**: เส้นแบ่งและขอบการ์ด
- **มินต์ (Mint)**: ป้ายตัวเลือกอาหาร (เผ็ด/ไข่/หมายเหตุ) แท็บที่เลือกอยู่ และสถานะกำลังดำเนินการ

### Named Rules
**The Butter Is for Numbers Rule.** เหลืองเนยใช้กับเลขคิวและสิ่งที่ลูกค้าต้องจำ ไม่ใช้เป็นพื้นตกแต่ง
**The Coral Means Act Rule.** ปะการังปรากฏตรงที่คนต้องลงมือ: ยืนยัน ส่งมอบ หรือดูเลขออเดอร์ ไม่ใช้เป็นสีหัวข้อทั่วไป

## Typography

**Display Font:** Mali (fallback cursive) โหลดน้ำหนัก 500/600/700
**Body Font:** Noto Sans Thai (fallback sans-serif)

**Character:** Mali ให้ความรู้สึกเขียนมือบนใบสั่งอาหาร ส่วน Noto Sans Thai อ่านไทยเร็วและชัดในขนาดเล็ก

### Hierarchy
- **Display** (500, clamp 45–76px, 1.08): พาดหัวหน้าแรก "มื้อนี้กินอะไรดี?" และหัวหน้าคิวของฉัน / คิวในครัว
- **Headline** (500, 26–30px, 1.2): หัวข้อส่วน เช่น เมนูวันนี้ ตะกร้า และชื่อเมนูในหน้าต่างตัวเลือก
- **Title** (700, 17–19px, 1.35): ชื่ออาหาร ชื่อลูกค้า และรายการในใบสั่ง
- **Body** (400, 16px, 1.55): ข้อความทั่วไป คำอธิบายใช้ 14px
- **Label** (800, 12–13px): หมวดอาหารสีปะการัง ป้ายสถานะ และป้ายตัวเลือก
- **Queue Number** (Mali 500, 56–76px, 1, tabular): เลขคิวบนใบคิวและกระดานเรียกรับ

### Named Rules
**The Tabular Money Rule.** ราคา จำนวน เวลา และเลขคิวใช้ `font-variant-numeric: tabular-nums` เสมอ ตัวเลขจะไม่ขยับเวลาอัปเดต

## Layout

ความกว้างสูงสุด 1440px (หน้าร้าน 1500px) ระยะขอบ 24px บนจอใหญ่ และ 14px บนมือถือ
- **หน้าเมนู:** สองคอลัมน์ เนื้อหา + ตะกร้ากว้าง 370px ที่ติดจอ รายการอาหารเป็นกริด 2 คอลัมน์ แต่ละแถวเป็น ภาพ / ข้อมูล / ปุ่ม
- **หน้าคิวของฉัน:** ใบคิวกว้าง (1.15fr) คู่กับ timeline 4 ขั้น (0.85fr)
- **หน้าร้าน:** คิวในครัว (1fr) + แผงเรียกรับ (360–440px) ที่ติดจอเต็มความสูง

Breakpoints:
- **1100px:** ตะกร้ากลายเป็น side sheet และแผงเรียกรับย้ายขึ้นไปอยู่บนคิวในครัว
- **760px:** ใช้ bottom nav และหน้าต่างตัวเลือกกลายเป็น bottom sheet
- **390px:** ปุ่ม "เพิ่ม" ย้ายลงใต้ข้อความ

ระยะห่างใช้จังหวะ 8 / 14 / 24 / 32 / 56px เว้นที่เหนือหัวข้อมากกว่าใต้หัวข้อ

## Elevation & Depth

ระบบแบนเป็นหลัก แยกชั้นด้วยสีพื้น (เขียวขาว → ขาว → มินต์) และเส้นขอบ เงามีเฉพาะชั้นที่ลอยอยู่เหนือหน้า

### Shadow Vocabulary
- **Sheet** (`0 18px 50px rgba(35, 53, 45, .14)`): ใบคิว ตะกร้าแบบ side sheet และหน้าต่างตัวเลือก
- **Action Bar** (`0 10px 28px rgba(99, 43, 38, .28)`): แถบ "ดูตะกร้า" ปะการังบนมือถือ

### Named Rules
**The Flat-at-Rest Rule.** การ์ดและใบสั่งในหน้าไม่มีเงา เงาใช้เฉพาะสิ่งที่ลอยทับเนื้อหา

## Shapes

มุมโค้งปานกลางที่ดูเป็นมิตร: ปุ่มและช่องกรอก 10px การ์ด ใบสั่ง และกล่องว่าง 16px ปุ่มกรองและป้ายเป็นแคปซูล 999px

ซิกเนเจอร์คือมุมไม่เท่ากันแบบกระดาษที่ฉีกมา: ตะกร้าและหน้าต่างตัวเลือกใช้ `24px 8px 24px 24px` แถบหัวหน้าแรกใช้ `28px 28px 10px 28px` และใบคิวมีขอบล่างหยักแบบฉีก (radial-gradient 16px) โลโก้ "คิว" เป็นวงรีบิดเล็กน้อย ทำมุม -4°

## Components

### Buttons
- **Shape:** มุมโค้ง 10px สูงอย่างน้อย 44px ตัวหนา 800
- **Primary (เขียวใบไม้):** ตรวจคิว เริ่มทำ ไปดูเมนู hover เป็นเขียวเข้ม
- **Checkout (ปะการัง):** ยืนยันและรับเลขคิว ใส่ตะกร้า ส่งมอบแล้ว ตอน disabled เป็นเทาอ่อน #d7ddd9
- **Add (ชมพูกุหลาบ):** ปุ่ม "เพิ่ม" บนการ์ดอาหาร hover เป็นปะการังตัวขาว
- **Focus:** เส้นเหลืองเนย 3px ห่างจากขอบ 3px ทุกปุ่ม

### Chips
- **Filter:** แคปซูลขาว ขอบเส้นมินต์ เมื่อเลือกเป็นพื้นเขียวใบไม้ตัวขาว
- **Option:** แคปซูลมินต์ ตัวเขียวเข้ม 13px แสดงความเผ็ด ไข่ และหมายเหตุ ในตะกร้าและใบสั่ง
- **Choice (radio):** ในหน้าต่างตัวเลือก เป็นแคปซูลพื้นเขียวขาว เมื่อเลือกเป็นพื้นเขียวใบไม้
- **Quick note:** แคปซูลขอบเส้นประ เมื่อใช้แล้วเป็นเส้นทึบพื้นมินต์

### Cards / Containers
- **การ์ดอาหาร:** ขาว แบ่งเป็นภาพ 156px / ข้อมูล / ปุ่ม การ์ดที่อยู่มุมของกริดได้มุมโค้ง 16px เฉพาะด้านนอก
- **ใบสั่ง (หน้าร้าน):** ขาว ขอบเส้นมินต์ แบ่งด้วยเส้นประระหว่างเลขออเดอร์กับรายการ ใบที่กำลังทำเป็นพื้น #fffbf0 ขอบเหลือง ใบที่รอเกิน 10 นาทีเป็นพื้น #fff6f4 ขอบชมพู และมีคำว่า "นานแล้ว"

### Inputs / Fields
- **Style:** พื้นขาว ขอบ #c8d5cd มุม 10px สูง 48px placeholder สี #7c8b84
- **Focus:** เส้นเหลืองเนย 3px

### Navigation
- **Desktop:** แท็บกลางหัวหน้า ตัวเทาเขียว แท็บที่เลือกอยู่และ hover เป็นพื้นมินต์ตัวเขียวเข้ม มีจุดปะการังเมื่อมีคิวที่กำลังติดตาม
- **Mobile:** bottom nav 3 ปุ่ม ไอคอนอยู่บนข้อความ รองรับ safe area

### ใบคิว (Signature Component)
หัวสีเหลืองเนย เลขคิว Mali ขนาด 44–76px ขอบล่างหยักแบบฉีก ตามด้วยสถานะ สรุปรายการ และยอดรวมบนพื้นขาว

### กระดานเรียกรับ (Signature Component)
แผงเขียวเข้มเต็มความสูงในหน้าร้าน เลขคิวพร้อมรับเป็นตัวเหลืองเนยขนาด 56–76px คำนำหน้า "027-" ตัวเล็ก ออเดอร์ที่เพิ่งพร้อมจะย่อเข้ามา (scale .94 → 1, 600ms `cubic-bezier(.16, 1, .3, 1)`) และปิดเมื่อผู้ใช้ตั้งค่าลดการเคลื่อนไหว

## Do's and Don'ts

### Do:
- **Do** ใช้เขียวใบไม้กับการกระทำหลัก และปะการังกับการยืนยัน ส่งมอบ และเลขออเดอร์
- **Do** แสดงสถานะออเดอร์ด้วยชื่อขั้นภาษาไทยคู่กับสีเสมอ
- **Do** ให้ทุกจุดที่กดได้สูงอย่างน้อย 44px และมีวงแหวนโฟกัสสีเหลืองเนย
- **Do** แสดงตัวเลือกอาหาร (เผ็ด/ไข่/หมายเหตุ) เป็นป้ายมินต์ทุกที่ที่มีรายการอาหาร
- **Do** ปิด animation และ transition เมื่อ `prefers-reduced-motion: reduce`

### Don't:
- **Don't** ใช้พื้นครีมแทนพื้นเขียวขาว (#f8fbf6)
- **Don't** ใช้ Mali กับข้อความยาว ปุ่ม หรือช่องกรอก
- **Don't** กลับไปใช้บอร์ด 4 คอลัมน์เท่ากันในหน้าร้าน
- **Don't** ใช้แถบสีด้านเดียวของกล่องบอกสถานะ ให้ใช้พื้นอ่อนและขอบทั้งกรอบพร้อมป้ายคำ
- **Don't** ใช้เหลืองเนยเป็นพื้นตกแต่งทั่วไป เพราะสีนี้สงวนไว้สำหรับเลขคิว
