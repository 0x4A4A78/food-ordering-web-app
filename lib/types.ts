import type { EggId, SpiceLevel } from "./options";

export type Status = "Pending" | "Preparing" | "Ready" | "Completed";

export const statusOrder: Status[] = ["Pending", "Preparing", "Ready", "Completed"];

export type MenuItem = { id: number; name: string; detail: string; price: number; category: string; photo: string | null };

export type Order = { id: string; customer: string; items: string; total: number; status: Status; time: string; createdAt: string };

// หนึ่งบรรทัดในตะกร้า = เมนูเดียวกัน + ตัวเลือกชุดเดียวกัน
export type OrderLineInput = { foodId: number; quantity: number; spice: SpiceLevel; egg: EggId; note: string };
