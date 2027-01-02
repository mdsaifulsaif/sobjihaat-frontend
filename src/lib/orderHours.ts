// ✅ Order নেওয়ার সময় (dashboard এ সেট) — checkout এ দেখানোর ছোট helper

export interface DeliverySlot {
  start: string; // "09:00"
  end: string;
  available?: boolean;
}

export interface OrderHours {
  acceptingOrders: boolean;
  closedMessage: string;
  openTime: string;
  closeTime: string;
  lastOrderTime: string;
  slotLeadMinutes: number;
  slots: DeliverySlot[];
  status: {
    acceptingOrders: boolean;
    closedMessage: string;
    today: string;
    tomorrow: string;
    nowMinutes: number;
    asapToday: boolean;
    beforeOpening: boolean;
    todaySlots: DeliverySlot[];
  };
}

// "13:00" → "1:00 PM"
export const formatTime = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return time;
  const suffix = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
};

export const slotLabel = (slot: { start: string; end: string }) => `${formatTime(slot.start)} – ${formatTime(slot.end)}`;

// server থেকে আসার আগে: বাংলাদেশ (UTC+6) এর আজ/কাল — phone এর timezone যাই হোক
export const dhakaDateKey = (date: Date = new Date(), addDays = 0) => {
  const d = new Date(date.getTime() + 6 * 3600_000 + addDays * 86400_000);
  return d.toISOString().slice(0, 10);
};

// "2027-01-06" → "Wednesday, 6 Jan"
export const dayLabel = (key: string) =>
  new Date(`${key}T12:00:00+06:00`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "short",
    timeZone: "Asia/Dhaka",
  });

// ✅ order কবে পৌঁছাবে: "Today · 9:00 AM – 11:00 AM", "Tomorrow", "Fri, 8 Jan"
// deliveryDate না থাকলে = আজ, যত তাড়াতাড়ি সম্ভব
export const deliveryWhen = (
  order: { deliveryDate?: string | null; deliveryTime?: string | null; deliveryTimeEnd?: string | null },
  now: Date = new Date(),
): { label: string; later: boolean } => {
  const time = order.deliveryTime
    ? order.deliveryTimeEnd
      ? slotLabel({ start: order.deliveryTime, end: order.deliveryTimeEnd })
      : formatTime(order.deliveryTime)
    : "";
  if (!order.deliveryDate) return { label: time ? `Today · ${time}` : "As soon as possible", later: false };

  const key = dhakaDateKey(new Date(order.deliveryDate));
  const today = dhakaDateKey(now);
  const day =
    key === today
      ? "Today"
      : key === dhakaDateKey(now, 1)
        ? "Tomorrow"
        : new Date(`${key}T12:00:00+06:00`).toLocaleDateString("en-GB", {
            weekday: "short",
            day: "numeric",
            month: "short",
            timeZone: "Asia/Dhaka",
          });
  return { label: time ? `${day} · ${time}` : day, later: key > today };
};
