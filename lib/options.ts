// ตัวเลือกเพิ่มเติมต่อจาน ใช้ร่วมกันทั้งหน้าเว็บและ API
// ราคาไข่ใช้จากไฟล์นี้ฝั่งเซิร์ฟเวอร์เสมอ ไม่เชื่อราคาที่เบราว์เซอร์ส่งมา

export const spiceLevels = ["ไม่เผ็ด", "เผ็ดน้อย", "เผ็ดกลาง", "เผ็ดมาก"] as const;
export type SpiceLevel = (typeof spiceLevels)[number];
export const defaultSpice: SpiceLevel = "เผ็ดกลาง";

export const eggOptions = [
  { id: "none", label: "ไม่ใส่ไข่", price: 0 },
  { id: "fried", label: "ไข่ดาว", price: 10 },
  { id: "omelette", label: "ไข่เจียว", price: 15 },
] as const;
export type EggId = (typeof eggOptions)[number]["id"];

export const NOTE_MAX = 100;

export function findEgg(id: unknown) {
  return eggOptions.find((egg) => egg.id === id);
}

export function isSpiceLevel(value: unknown): value is SpiceLevel {
  return spiceLevels.includes(value as SpiceLevel);
}

// ข้อความสรุปตัวเลือก เช่น "เผ็ดมาก · ไข่ดาว · ไม่ใส่ผัก"
export function describeOptions(spice: SpiceLevel, egg: EggId, note: string) {
  const eggLabel = egg === "none" ? null : findEgg(egg)?.label;
  return [spice, eggLabel, note.trim() || null].filter(Boolean).join(" · ");
}
