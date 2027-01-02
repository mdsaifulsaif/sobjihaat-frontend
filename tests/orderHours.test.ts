// checkout এর সময় দেখানো: ১২ ঘণ্টার লেখা, বাংলাদেশের আজ/কাল
import { describe, expect, it } from "vitest";
import { dayLabel, dhakaDateKey, formatTime, slotLabel } from "../src/lib/orderHours";

describe("order hours helper", () => {
  it("সময় AM/PM এ", () => {
    expect(formatTime("09:00")).toBe("9:00 AM");
    expect(formatTime("12:30")).toBe("12:30 PM");
    expect(formatTime("00:15")).toBe("12:15 AM");
    expect(formatTime("17:00")).toBe("5:00 PM");
    expect(slotLabel({ start: "15:00", end: "17:00" })).toBe("3:00 PM – 5:00 PM");
  });

  it("আজ/কাল বাংলাদেশ সময়ে — UTC তে আগের দিন থাকলেও", () => {
    // Dhaka 2027-01-06 রাত ১টা = UTC 2027-01-05 19:00
    const lateNight = new Date("2027-01-05T19:00:00Z");
    expect(dhakaDateKey(lateNight)).toBe("2027-01-06");
    expect(dhakaDateKey(lateNight, 1)).toBe("2027-01-07");
    expect(dhakaDateKey(new Date("2027-01-31T20:00:00Z"), 1)).toBe("2027-02-02");
  });

  it("দিনের নাম", () => {
    expect(dayLabel("2027-01-06")).toMatch(/^Wednesday,? 6 Jan$/);
  });
});

import { deliveryWhen } from "../src/lib/orderHours";

describe("deliveryWhen (rider panel)", () => {
  const now = new Date("2027-01-05T14:00:00+06:00");
  it("তারিখ না থাকলে আজ, যত তাড়াতাড়ি", () => {
    expect(deliveryWhen({}, now)).toEqual({ label: "As soon as possible", later: false });
  });
  it("কালকের order আলাদা করে চেনা যায়", () => {
    const tomorrowMidnight = new Date("2027-01-06T00:00:00+06:00").toISOString();
    expect(deliveryWhen({ deliveryDate: tomorrowMidnight }, now)).toEqual({ label: "Tomorrow", later: true });
    expect(
      deliveryWhen({ deliveryDate: tomorrowMidnight, deliveryTime: "09:00", deliveryTimeEnd: "11:00" }, now).label,
    ).toBe("Tomorrow · 9:00 AM – 11:00 AM");
  });
  it("আজকের slot", () => {
    const todayMidnight = new Date("2027-01-05T00:00:00+06:00").toISOString();
    expect(deliveryWhen({ deliveryDate: todayMidnight, deliveryTime: "15:00" }, now)).toEqual({
      label: "Today · 3:00 PM",
      later: false,
    });
  });
});
