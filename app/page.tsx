"use client";

import { CSSProperties, FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import { statusOrder, type MenuItem, type Order, type OrderLineInput, type Status } from "@/lib/types";
import { defaultSpice, describeOptions, eggOptions, findEgg, NOTE_MAX, spiceLevels, type EggId, type SpiceLevel } from "@/lib/options";

type View = "menu" | "track" | "vendor";

const POLL_MS = 5000;

const baht = new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB", maximumFractionDigits: 0 });
const quickNotes = ["ไม่ใส่ผัก", "ไม่ใส่ผงชูรส", "ไข่ไม่สุก", "แยกน้ำ", "ใส่กล่อง"];

type CartLine = { key: string; line: OrderLineInput; item: MenuItem; unitPrice: number };
const lineKey = (line: Omit<OrderLineInput, "quantity">) => JSON.stringify([line.foodId, line.spice, line.egg, line.note]);

// รูปตัวอย่าง /food-menu.jpg เป็นภาพเดียวแบ่ง 4 ช่อง ใช้คลาส photo-one…four เลือกช่อง
// ถ้าเมนูในฐานข้อมูลมี image_url เป็นรูปอื่น จะแสดงรูปนั้นเต็มกรอบแทน
const spriteSlots = ["photo-one", "photo-two", "photo-three", "photo-four"];
function photoProps(item: MenuItem): { className: string; style?: CSSProperties } {
  if (!item.photo || item.photo === "/food-menu.jpg") return { className: spriteSlots[(item.id - 1) % spriteSlots.length] };
  return { className: "", style: { backgroundImage: `url(${JSON.stringify(item.photo)})`, backgroundSize: "cover", backgroundPosition: "center" } };
}

async function api<T>(input: string, init?: RequestInit): Promise<T> {
  const response = await fetch(input, { cache: "no-store", ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.error ?? "เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ"), { status: response.status });
  return data as T;
}

const statusCopy: Record<Status, { label: string; title: string; detail: string }> = {
  Pending: { label: "รับออเดอร์", title: "ร้านได้รับออเดอร์แล้ว", detail: "กำลังรอร้านเริ่มทำอาหาร" },
  Preparing: { label: "กำลังทำ", title: "กำลังทำให้อร่อยอยู่", detail: "อีกไม่นานก็พร้อมรับแล้ว" },
  Ready: { label: "พร้อมรับ", title: "อาหารพร้อมแล้ว!", detail: "แจ้งหมายเลขคิวที่หน้าร้านได้เลย" },
  Completed: { label: "รับแล้ว", title: "ส่งมอบอาหารแล้ว", detail: "ขอให้อร่อยกับมื้อนี้นะ" },
};

function Icon({ name }: { name: "menu" | "ticket" | "shop" | "bag" | "search" | "close" | "minus" | "plus" | "check" }) {
  const paths = {
    menu: <><path d="M5 7h14M5 12h14M5 17h9" /></>,
    ticket: <><path d="M5 4h14v4a2 2 0 0 0 0 4v8H5v-8a2 2 0 0 0 0-4V4Z" /><path d="M9 9h6M9 14h4" /></>,
    shop: <><path d="M4 10h16l-2-5H6l-2 5Z" /><path d="M6 10v9h12v-9M9 19v-5h6v5" /></>,
    bag: <><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    search: <><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    minus: <path d="M6 12h12" />,
    plus: <path d="M12 6v12M6 12h12" />,
    check: <path d="m6 12 4 4 8-9" />,
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>;
}

export default function Home() {
  const [view, setView] = useState<View>("menu");
  const [category, setCategory] = useState("ทั้งหมด");
  const [cart, setCart] = useState<Record<string, OrderLineInput>>({});
  const [customizing, setCustomizing] = useState<MenuItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [menuCategories, setMenuCategories] = useState<string[]>([]);
  const [menuState, setMenuState] = useState<"loading" | "ready" | "error">("loading");
  const [menuAttempt, setMenuAttempt] = useState(0);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersError, setOrdersError] = useState("");
  const [ordersRefresh, setOrdersRefresh] = useState(0);
  const [advancing, setAdvancing] = useState<string | null>(null);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [activeOrder, setActiveOrder] = useState<Order | undefined>(undefined);
  const [lookupValue, setLookupValue] = useState("");
  const [lookupError, setLookupError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [dateLabel, setDateLabel] = useState("");

  // เก็บเฉพาะหมายเลขออเดอร์ล่าสุดของลูกค้าไว้ในเครื่อง ข้อมูลออเดอร์จริงอยู่ในฐานข้อมูล
  useEffect(() => {
    const storedActive = localStorage.getItem("active-order-027");
    const frame = requestAnimationFrame(() => {
      if (storedActive) { setActiveOrderId(storedActive); setLookupValue(storedActive); }
      setDateLabel(new Intl.DateTimeFormat("th-TH", { dateStyle: "full" }).format(new Date()));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (activeOrderId) localStorage.setItem("active-order-027", activeOrderId);
  }, [activeOrderId]);

  // Customer A.1 : โหลดเมนูจากฐานข้อมูล
  useEffect(() => {
    let cancelled = false;
    api<{ categories: string[]; menu: MenuItem[] }>("/api/menu")
      .then((data) => { if (cancelled) return; setMenu(data.menu); setMenuCategories(data.categories); setMenuState("ready"); })
      .catch(() => { if (!cancelled) setMenuState("error"); });
    return () => { cancelled = true; };
  }, [menuAttempt]);

  // Customer A.9 : ดึงสถานะออเดอร์ของตัวเองซ้ำทุก 5 วินาที
  useEffect(() => {
    if (!activeOrderId) return;
    let cancelled = false;
    const load = () => api<{ order: Order }>(`/api/orders/${encodeURIComponent(activeOrderId)}`)
      .then((data) => { if (!cancelled) setActiveOrder(data.order); })
      .catch((error: { status?: number }) => { if (!cancelled && error.status === 404) setActiveOrder(undefined); });
    load();
    const timer = setInterval(load, POLL_MS);
    return () => { cancelled = true; clearInterval(timer); };
  }, [activeOrderId]);

  // Vendor B.1 : ดึงออเดอร์ทั้งหมดซ้ำทุก 5 วินาทีระหว่างเปิดหน้าร้าน
  useEffect(() => {
    if (view !== "vendor") return;
    let cancelled = false;
    const load = () => api<{ orders: Order[] }>("/api/orders")
      .then((data) => { if (!cancelled) { setOrders(data.orders); setOrdersError(""); } })
      .catch((error: Error) => { if (!cancelled) setOrdersError(error.message); });
    load();
    const timer = setInterval(load, POLL_MS);
    return () => { cancelled = true; clearInterval(timer); };
  }, [view, ordersRefresh]);

  const categories = ["ทั้งหมด", ...menuCategories];
  const filteredMenu = category === "ทั้งหมด" ? menu : menu.filter((item) => item.category === category);
  // บรรทัดในตะกร้า = เมนู + ตัวเลือกชุดเดียวกัน เมนูที่หายไปจากเมนูล่าสุดจะไม่แสดง
  const cartLines = useMemo<CartLine[]>(() => Object.entries(cart).flatMap(([key, line]) => {
    const item = menu.find((food) => food.id === line.foodId);
    return item ? [{ key, line, item, unitPrice: item.price + (findEgg(line.egg)?.price ?? 0) }] : [];
  }), [cart, menu]);
  const total = cartLines.reduce((sum, { line, unitPrice }) => sum + unitPrice * line.quantity, 0);
  const itemCount = cartLines.reduce((sum, { line }) => sum + line.quantity, 0);

  function addToCart(line: OrderLineInput) {
    const key = lineKey(line);
    setCart((current) => ({ ...current, [key]: { ...line, quantity: Math.min(99, (current[key]?.quantity ?? 0) + line.quantity) } }));
  }

  function adjust(key: string, amount: number) {
    setCart((current) => {
      const line = current[key];
      if (!line) return current;
      const quantity = Math.min(99, Math.max(0, line.quantity + amount));
      const updated = { ...current, [key]: { ...line, quantity } };
      if (!quantity) delete updated[key];
      return updated;
    });
  }

  // Customer A.7–A.8 : ส่งออเดอร์ไปบันทึกในฐานข้อมูล แล้วรับหมายเลขออเดอร์กลับมา
  async function placeOrder() {
    if (!customerName.trim() || !cartLines.length || submitting) return;
    setSubmitting(true);
    setCheckoutError("");
    try {
      const { order } = await api<{ order: Order }>("/api/orders", {
        method: "POST",
        body: JSON.stringify({ customerName: customerName.trim(), items: cartLines.map(({ line }) => line) }),
      });
      setActiveOrder(order);
      setActiveOrderId(order.id);
      setLookupValue(order.id);
      setCart({});
      setCustomerName("");
      setCartOpen(false);
      navigate("track", order.id);
    } catch (error) {
      setCheckoutError((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  async function findOrder(event: FormEvent) {
    event.preventDefault();
    const normalized = lookupValue.trim().toUpperCase();
    if (!normalized) return;
    try {
      const { order } = await api<{ order: Order }>(`/api/orders/${encodeURIComponent(normalized)}`);
      setLookupError("");
      setActiveOrder(order);
      setActiveOrderId(order.id);
    } catch (error) {
      setLookupError((error as { status?: number }).status === 404 ? "ไม่พบหมายเลขนี้ ลองตรวจรูปแบบ เช่น 027-041" : (error as Error).message);
    }
  }

  // Vendor B.5–B.7 : เลื่อนสถานะทีละขั้น เซิร์ฟเวอร์ตรวจว่าสถานะเดิมยังตรงกันก่อนเปลี่ยน
  async function advanceOrder(order: Order) {
    setAdvancing(order.id);
    try {
      const { order: updated } = await api<{ order: Order }>(`/api/orders/${encodeURIComponent(order.id)}`, {
        method: "PATCH",
        body: JSON.stringify({ from: order.status }),
      });
      setOrders((current) => current.map((item) => item.id === updated.id ? updated : item));
      if (updated.id === activeOrderId) setActiveOrder(updated);
      setOrdersError("");
    } catch (error) {
      setOrdersError((error as Error).message);
      setOrdersRefresh((value) => value + 1);
    } finally {
      setAdvancing(null);
    }
  }

  function navigate(next: View, orderId = activeOrderId) {
    setView(next);
    setCartOpen(false);
    window.history.replaceState(null, "", `?view=${next}${next === "track" && orderId ? `&order=${orderId}` : ""}`);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  }

  function openCart() {
    if (window.matchMedia("(max-width: 1100px)").matches) setCartOpen(true);
    else document.getElementById("customer-name")?.focus();
  }

  return <>
    <a className="skip-link" href="#content">ข้ามไปยังเนื้อหา</a>
    <header className="topbar">
      <button className="brand" onClick={() => navigate("menu")} aria-label="ครัวหน้าซอย กลับหน้าเมนู"><span>คิว</span><strong>ครัวหน้าซอย</strong></button>
      <nav className="desktop-nav" aria-label="เมนูหลัก">
        <button aria-pressed={view === "menu"} onClick={() => navigate("menu")}><Icon name="menu"/>เมนู</button>
        <button aria-pressed={view === "track"} onClick={() => navigate("track")}><Icon name="ticket"/>คิวของฉัน{activeOrder && activeOrder.status !== "Completed" && <i />}</button>
        <button aria-pressed={view === "vendor"} onClick={() => navigate("vendor")}><Icon name="shop"/>หน้าร้าน</button>
      </nav>
      {view === "menu" ? <button className="bag-button" onClick={openCart} aria-expanded={cartOpen}><Icon name="bag"/><span>ตะกร้า</span><b role="status" aria-atomic="true">{itemCount}</b></button> : <span className="open-badge">เปิดรับออเดอร์</span>}
    </header>

    <main id="content" tabIndex={-1}>
      {view === "menu" && <div className="ordering-layout">
        <section className="menu-pane">
          {activeOrder && activeOrder.status !== "Completed" && <button className="active-order-strip" onClick={() => navigate("track")}><span><Icon name="ticket"/><b>{activeOrder.id}</b></span><span>{statusCopy[activeOrder.status].title}</span><strong>ดูคิว</strong></button>}
          <div className="intro">
            <div><h1>มื้อนี้<br/>กินอะไรดี?</h1><p>อาหารตามสั่งทำสดทุกจาน กดสั่งแล้วไปหาที่นั่งรอได้เลย</p></div>
            <div className="wait-note"><span>ช่วงนี้รอประมาณ</span><strong>12–18</strong><span>นาที</span></div>
          </div>
          <div className="menu-tools"><div><h2>เมนูวันนี้</h2><p>เลือกของอร่อยใส่ตะกร้าได้เลย</p></div><div className="filters" aria-label="กรองหมวดอาหาร">{categories.map((name) => <button key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>{name}</button>)}</div></div>
          {menuState === "loading" && <p className="menu-status" role="status">กำลังโหลดเมนู…</p>}
          {menuState === "error" && <div className="menu-status" role="alert"><p>โหลดเมนูไม่สำเร็จ ตรวจการเชื่อมต่อฐานข้อมูลแล้วลองใหม่</p><button onClick={() => { setMenuState("loading"); setMenuAttempt((value) => value + 1); }}>ลองอีกครั้ง</button></div>}
          {menuState === "ready" && !filteredMenu.length && <p className="menu-status">ยังไม่มีเมนูในหมวดนี้</p>}
          <div className="food-list">{filteredMenu.map((item) => { const photo = photoProps(item); return <article className="food-row" key={item.id}>
            <div className={`food-photo ${photo.className}`} style={photo.style} role="img" aria-label={`ภาพ${item.name}`} />
            <div className="food-info"><span>{item.category}</span><h3>{item.name}</h3><p>{item.detail}</p><strong>{baht.format(item.price)}</strong></div>
            <button className="add-button" onClick={() => setCustomizing(item)} aria-haspopup="dialog">เพิ่ม<span className="sr-only"> {item.name}</span></button>
          </article>; })}</div>
        </section>
        <CartPanel open={cartOpen} onClose={() => setCartOpen(false)} lines={cartLines} total={total} name={customerName} setName={setCustomerName} adjust={adjust} placeOrder={placeOrder} submitting={submitting} error={checkoutError}/>
      </div>}

      {view === "track" && <section className="tracking-page">
        <div className="tracking-head"><div><h1>คิวของฉัน</h1><p>เก็บเลขออเดอร์ไว้ แล้วกลับมาตรวจได้ทุกเมื่อ</p></div><form className="lookup-form" onSubmit={findOrder}><label htmlFor="order-number">หมายเลขออเดอร์</label><div><Icon name="search"/><input id="order-number" name="order-number" autoComplete="off" spellCheck={false} value={lookupValue} onChange={(event) => setLookupValue(event.target.value)} placeholder="เช่น 027-041…"/><button>ตรวจคิว</button></div>{lookupError && <p role="alert">{lookupError}</p>}</form></div>
        {activeOrder ? <div className="ticket-layout">
          <article className="queue-ticket">
            <header><span>หมายเลขคิว</span><strong>{activeOrder.id}</strong><small>สั่งเมื่อ {activeOrder.time} น.</small></header>
            <div className="ticket-status"><span className={`status-symbol status-${activeOrder.status.toLowerCase()}`}><Icon name={activeOrder.status === "Completed" ? "check" : "ticket"}/></span><div><p>สถานะตอนนี้</p><h2 aria-live="polite">{statusCopy[activeOrder.status].title}</h2><span>{statusCopy[activeOrder.status].detail}</span></div></div>
            <div className="order-summary"><div><span>ชื่อผู้สั่ง</span><strong>{activeOrder.customer}</strong></div><div><span>รายการ</span><strong>{activeOrder.items}</strong></div><div><span>ยอดรวม</span><strong>{baht.format(activeOrder.total)}</strong></div></div>
          </article>
          <ol className="progress-list">{statusOrder.map((status, index) => { const currentIndex = statusOrder.indexOf(activeOrder.status); return <li key={status} className={index < currentIndex ? "done" : index === currentIndex ? "current" : ""}><span>{index < currentIndex ? <Icon name="check"/> : index + 1}</span><div><strong>{statusCopy[status].label}</strong><small>{statusCopy[status].detail}</small></div>{index === currentIndex && <b>ตอนนี้</b>}</li>; })}</ol>
        </div> : <div className="no-order"><Icon name="ticket"/><h2>ยังไม่มีคิวที่กำลังติดตาม</h2><p>กรอกหมายเลขออเดอร์ด้านบน หรือเริ่มเลือกอาหารก่อน</p><button onClick={() => navigate("menu")}>ไปดูเมนู</button></div>}
      </section>}

      {view === "vendor" && <VendorBoard orders={orders} error={ordersError} advancing={advancing} onAdvance={advanceOrder} dateLabel={dateLabel}/>}
    </main>

    <nav className="mobile-nav" aria-label="เมนูหลักบนมือถือ"><button aria-pressed={view === "menu"} onClick={() => navigate("menu")}><Icon name="menu"/><span>เมนู</span></button><button aria-pressed={view === "track"} onClick={() => navigate("track")}><Icon name="ticket"/><span>คิวของฉัน</span>{activeOrder && activeOrder.status !== "Completed" && <i />}</button><button aria-pressed={view === "vendor"} onClick={() => navigate("vendor")}><Icon name="shop"/><span>หน้าร้าน</span></button></nav>
    {customizing && <OptionDialog key={customizing.id} item={customizing} onClose={() => setCustomizing(null)} onAdd={(line) => { addToCart(line); setCustomizing(null); }}/>}
    {view === "menu" && itemCount > 0 && <button className="mobile-cart-bar" onClick={openCart}><span><Icon name="bag"/><b>{itemCount} รายการ</b></span><strong>ดูตะกร้า · {baht.format(total)}</strong></button>}
  </>;
}

function CartPanel({ open, onClose, lines, total, name, setName, adjust, placeOrder, submitting, error }: { open: boolean; onClose: () => void; lines: CartLine[]; total: number; name: string; setName: (value: string) => void; adjust: (key: string, amount: number) => void; placeOrder: () => void; submitting: boolean; error: string }) {
  const panelRef = useRef<HTMLElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    returnFocusRef.current = document.activeElement as HTMLElement;
    const background = document.querySelectorAll<HTMLElement>(".topbar, .menu-pane, .mobile-nav, .mobile-cart-bar");
    background.forEach((element) => element.setAttribute("inert", ""));
    panelRef.current?.querySelector<HTMLElement>("button")?.focus();
    return () => {
      background.forEach((element) => element.removeAttribute("inert"));
      returnFocusRef.current?.focus();
    };
  }, [open]);

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") { onClose(); return; }
    if (event.key !== "Tab" || !panelRef.current) return;
    const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>("button:not(:disabled), input:not(:disabled)"));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  return <><button className={`cart-scrim ${open ? "show" : ""}`} onClick={onClose} aria-label="ปิดตะกร้า" tabIndex={open ? 0 : -1}/><aside ref={panelRef} onKeyDown={handleKeyDown} className={`cart-panel ${open ? "open" : ""}`} aria-label="ตะกร้าอาหาร" role={open ? "dialog" : undefined} aria-modal={open || undefined}><header><div><span>ออเดอร์ของคุณ</span><h2>ตะกร้า</h2></div><button className="close-cart" onClick={onClose} aria-label="ปิดตะกร้า"><Icon name="close"/></button></header><div className="cart-lines">{lines.length ? lines.map(({ key, line, item, unitPrice }) => <div className="cart-line" key={key}><div><h3>{item.name}</h3><p className="cart-options">{describeOptions(line.spice, line.egg, line.note)}</p><p>{baht.format(unitPrice)} ต่อจาน</p></div><strong>{baht.format(unitPrice * line.quantity)}</strong><div className="quantity"><button onClick={() => adjust(key, -1)} aria-label={`ลด ${item.name}`}><Icon name="minus"/></button><span>{line.quantity}</span><button onClick={() => adjust(key, 1)} disabled={line.quantity >= 99} aria-label={`เพิ่ม ${item.name}`}><Icon name="plus"/></button></div></div>) : <div className="empty-cart"><Icon name="bag"/><p>ตะกร้ายังว่างอยู่</p><span>กดเพิ่มเมนูที่อยากกินได้เลย</span></div>}</div><div className="cart-total"><span>ยอดรวม</span><strong>{baht.format(total)}</strong></div><label className="name-field" htmlFor="customer-name"><span>ชื่อสำหรับเรียกรับอาหาร</span><input id="customer-name" name="customer-name" autoComplete="off" value={name} onChange={(event) => setName(event.target.value)} placeholder="เช่น เมย์…"/></label><button className="checkout" onClick={placeOrder} disabled={!lines.length || !name.trim() || submitting}>{submitting ? "กำลังส่งออเดอร์…" : "ยืนยันและรับเลขคิว"}</button>{lines.length > 0 && !name.trim() && <p className="cart-help">กรอกชื่อก่อนยืนยันออเดอร์</p>}{error && <p className="cart-help" role="alert">{error}</p>}</aside></>;
}

// เลือกความเผ็ด ไข่ และพิมพ์หมายเหตุก่อนใส่ตะกร้า (ใช้ <dialog> ของเบราว์เซอร์ จัดการโฟกัสและปุ่ม Esc ให้เอง)
function OptionDialog({ item, onClose, onAdd }: { item: MenuItem; onClose: () => void; onAdd: (line: OrderLineInput) => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [spice, setSpice] = useState<SpiceLevel>(defaultSpice);
  const [egg, setEgg] = useState<EggId>("none");
  const [note, setNote] = useState("");
  const [quantity, setQuantity] = useState(1);
  const unitPrice = item.price + (findEgg(egg)?.price ?? 0);

  useEffect(() => {
    const dialog = dialogRef.current;
    // ไม่เรียก close() ตอน cleanup: Strict Mode รัน effect ซ้ำแล้ว event close จะไปปิด dialog ทันที
    // พอ component ถูกถอดออก <dialog> ก็หายไปจากหน้าเองอยู่แล้ว
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  function addQuickNote(text: string) {
    setNote((current) => {
      if (current.includes(text)) return current;
      const next = current.trim() ? `${current.trim()}, ${text}` : text;
      return next.slice(0, NOTE_MAX);
    });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    onAdd({ foodId: item.id, quantity, spice, egg, note: note.trim().replace(/\s+/g, " ") });
  }

  return <dialog ref={dialogRef} className="option-dialog" aria-labelledby="option-title" onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <form onSubmit={submit}>
      <header><div><span>{item.category}</span><h2 id="option-title">{item.name}</h2><p>{baht.format(item.price)}</p></div><button type="button" className="close-cart" onClick={onClose} aria-label="ปิด"><Icon name="close"/></button></header>
      <fieldset className="choice-group"><legend>ระดับความเผ็ด</legend><div>{spiceLevels.map((level) => <label key={level}><input type="radio" name="spice" value={level} checked={spice === level} onChange={() => setSpice(level)}/><span>{level}</span></label>)}</div></fieldset>
      <fieldset className="choice-group"><legend>เพิ่มไข่</legend><div>{eggOptions.map((option) => <label key={option.id}><input type="radio" name="egg" value={option.id} checked={egg === option.id} onChange={() => setEgg(option.id)}/><span>{option.label}{option.price > 0 && <small> +{baht.format(option.price)}</small>}</span></label>)}</div></fieldset>
      <div className="note-field">
        <label htmlFor="item-note">หมายเหตุถึงร้าน <small>(ไม่บังคับ)</small></label>
        <div className="quick-notes">{quickNotes.map((text) => <button type="button" key={text} onClick={() => addQuickNote(text)} aria-pressed={note.includes(text)}>{text}</button>)}</div>
        <textarea id="item-note" name="item-note" rows={2} maxLength={NOTE_MAX} value={note} onChange={(event) => setNote(event.target.value)} placeholder="เช่น ไม่ใส่ถั่วฝักยาว ขอข้าวน้อย…"/>
        <small aria-live="polite">{note.length}/{NOTE_MAX}</small>
      </div>
      <footer>
        <div className="quantity"><button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} disabled={quantity <= 1} aria-label="ลดจำนวน"><Icon name="minus"/></button><span aria-live="polite">{quantity}</span><button type="button" onClick={() => setQuantity((value) => Math.min(99, value + 1))} disabled={quantity >= 99} aria-label="เพิ่มจำนวน"><Icon name="plus"/></button></div>
        <button type="submit" className="checkout">ใส่ตะกร้า · {baht.format(unitPrice * quantity)}</button>
      </footer>
    </form>
  </dialog>;
}

// ---------------------------------------------------------------------
// หน้าร้าน: ซ้ายคือคิวในครัว (เก่าสุดก่อน) ขวาคือกระดานเรียกลูกค้ามารับ
// ---------------------------------------------------------------------
const LATE_MINUTES = 10;

// items จาก view เป็นหนึ่งบรรทัดต่อจาน เช่น "กะเพราหมูกรอบ × 2 (เผ็ดมาก · ไข่ดาว)"
function parseItems(items: string) {
  return items.split("\n").filter(Boolean).map((line) => {
    const match = line.match(/^(.*) × (\d+)(?: \((.*)\))?$/);
    if (!match) return { name: line, quantity: null as number | null, options: [] as string[] };
    return { name: match[1], quantity: Number(match[2]), options: match[3] ? match[3].split(" · ") : [] };
  });
}

function minutesSince(createdAt: string, now: number) {
  const created = Date.parse(createdAt);
  return Number.isNaN(created) ? null : Math.max(0, Math.floor((now - created) / 60000));
}

function waitLabel(minutes: number | null) {
  if (minutes === null) return "";
  if (minutes < 1) return "เพิ่งสั่ง";
  if (minutes < 60) return `รอ ${minutes} นาที`;
  if (minutes >= 1440) return `ค้างมา ${Math.floor(minutes / 1440)} วัน`;
  return `รอ ${Math.floor(minutes / 60)} ชม. ${minutes % 60} นาที`;
}

function VendorBoard({ orders, error, advancing, onAdvance, dateLabel }: { orders: Order[]; error: string; advancing: string | null; onAdvance: (order: Order) => void; dateLabel: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const oldestFirst = (a: Order, b: Order) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id);
  const kitchen = orders.filter((order) => order.status === "Pending" || order.status === "Preparing").sort(oldestFirst);
  const ready = orders.filter((order) => order.status === "Ready").sort(oldestFirst);
  const completed = orders.filter((order) => order.status === "Completed");
  const isLate = (order: Order) => (minutesSince(order.createdAt, now) ?? 0) >= LATE_MINUTES;
  const lateCount = kitchen.filter(isLate).length;

  return <section className="vendor-page">
    <div className="kitchen">
      <header className="kitchen-head">
        <div><p>{dateLabel}</p><h1>คิวในครัว</h1></div>
        <ul className="kitchen-stats" aria-label="สรุปคิวในครัว">
          <li className={lateCount ? "late" : ""}>รอเกิน {LATE_MINUTES} นาที <b>{lateCount}</b></li>
          <li>กำลังทำ <b>{kitchen.filter((order) => order.status === "Preparing").length}</b></li>
          <li>รอเริ่ม <b>{kitchen.filter((order) => order.status === "Pending").length}</b></li>
        </ul>
      </header>
      {error && <p className="vendor-error" role="alert">{error}</p>}
      {kitchen.length ? <ol className="slip-list">{kitchen.map((order) => {
        const late = isLate(order);
        const cooking = order.status === "Preparing";
        return <li key={order.id}><article className={`slip${cooking ? " cooking" : ""}${late ? " late" : ""}`} aria-label={`ออเดอร์ ${order.id}`}>
          <div className="slip-id"><strong>{order.id}</strong><span>{waitLabel(minutesSince(order.createdAt, now))}{late && " · นานแล้ว"}</span></div>
          <div className="slip-body">
            <h3>{order.customer}<span className={`slip-state${cooking ? " cooking" : ""}`}>{cooking ? "กำลังทำ" : "รอเริ่ม"}</span></h3>
            <ul className="slip-items">{parseItems(order.items).map((item, index) => <li key={index}>
              {item.quantity !== null && <b>{item.quantity}×</b>}<span className="slip-dish">{item.name}</span>
              {item.options.map((option) => <span className="option-chip" key={option}>{option}</span>)}
            </li>)}</ul>
          </div>
          <button className={cooking ? "finish" : ""} onClick={() => onAdvance(order)} disabled={advancing === order.id}>{advancing === order.id ? "กำลังบันทึก…" : cooking ? "ทำเสร็จแล้ว" : "เริ่มทำ"}</button>
        </article></li>;
      })}</ol> : <div className="kitchen-empty"><Icon name="check"/><h2>ครัวว่าง</h2><p>ยังไม่มีออเดอร์ค้าง ออเดอร์ใหม่จะขึ้นที่นี่เอง</p></div>}
    </div>

    <aside className="counter" aria-labelledby="counter-title">
      <h2 id="counter-title">เรียกรับอาหาร</h2>
      <p>เรียกเลขนี้ให้ลูกค้ามารับที่หน้าร้าน</p>
      <ol className="ready-list" aria-live="polite">{ready.map((order) => {
        const [prefix, number] = order.id.includes("-") ? [order.id.slice(0, order.id.lastIndexOf("-") + 1), order.id.slice(order.id.lastIndexOf("-") + 1)] : ["", order.id];
        return <li className="ready-ticket" key={order.id}>
          <div><span className="ready-number" aria-label={`หมายเลข ${order.id}`}><small>{prefix}</small>{number}</span><span className="ready-name">{order.customer}</span></div>
          <button onClick={() => onAdvance(order)} disabled={advancing === order.id}>{advancing === order.id ? "กำลังบันทึก…" : "ส่งมอบแล้ว"}</button>
        </li>;
      })}</ol>
      {!ready.length && <p className="counter-empty">ยังไม่มีอาหารรอรับ</p>}
      <footer>ส่งมอบแล้ววันนี้ <b>{completed.length}</b> ออเดอร์</footer>
    </aside>
  </section>;
}
