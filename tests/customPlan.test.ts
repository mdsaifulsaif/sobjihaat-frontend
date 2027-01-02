// কাস্টম প্ল্যান modal: plan এর item থেকে শুরু, পরিমাণ বাড়ানো-কমানো, ফাঁকা সারি বাদ
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { bump, itemsToSend, startItems } from "../src/components/subscription/customPlanItems";

const root = path.resolve(__dirname, "..");
const plans = readFileSync(path.join(root, "src/components/home/sections/SubscriptionPlans.tsx"), "utf8");

describe("custom plan", () => {
  it("plan এর item থেকে শুরু, brand/size নামের সাথে", () => {
    expect(startItems([
      { itemName: "গোসলের সাবান", quantity: "২টি", note: "Lifebuoy, ১৫০ গ্রাম" },
      { itemName: "টিস্যু", quantity: "১ রোল", note: "" },
      "মশার কয়েল",
      { itemName: " " },
    ])).toEqual([
      { itemName: "গোসলের সাবান (Lifebuoy, ১৫০ গ্রাম)", quantity: "২টি" },
      { itemName: "টিস্যু", quantity: "১ রোল" },
      { itemName: "মশার কয়েল", quantity: "" },
    ]);
    expect(startItems(undefined)).toEqual([]);
  });

  it("পরিমাণ বাড়ে-কমে, ১ এর নিচে না, বাংলা সংখ্যা থাকে", () => {
    expect(bump("২টি", 1)).toBe("৩টি");
    expect(bump("৯ রোল", 1)).toBe("১০ রোল");
    expect(bump("১টি", -1)).toBe("১টি");
    expect(bump("3 pcs", -1)).toBe("2 pcs");
    expect(bump("", 1)).toBe("২টি");
    expect(bump("", -1)).toBe("");
  });

  it("ফাঁকা সারি পাঠায় না", () => {
    expect(itemsToSend([{ itemName: " সাবান ", quantity: " ২টি " }, { itemName: "  ", quantity: "১" }])).toEqual([{ itemName: "সাবান", quantity: "২টি" }]);
  });

  it("plan section এ কাস্টম বাটন আছে", () => {
    expect(plans).toMatch(/CustomPlanModal/);
  });
});
