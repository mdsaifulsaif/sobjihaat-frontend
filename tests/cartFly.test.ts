// add to cart animation: পথের হিসাব, কোন cart এ যাবে, আর সব cart বোতামে target চিহ্ন
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FLY_SIZE, center, flightKeyframes, pickTarget } from "../src/lib/cartFly";

const root = path.resolve(__dirname, "..");
const read = (f: string) => readFileSync(path.join(root, f), "utf8");
const xy = (k: Keyframe) => (String(k.transform).match(/translate\((-?\d+)px, (-?\d+)px\)/) || []).slice(1).map(Number);

describe("cart fly animation", () => {
  it("ক্লিকের জায়গা থেকে শুরু, সোজা cart এর দিকে যায়, cart এর মাঝে শেষ", () => {
    const frames = flightKeyframes({ x: 300, y: 600 }, { x: 1200, y: 40 });
    const h = FLY_SIZE / 2;
    expect(xy(frames[0])).toEqual([300 - h, 600 - h]);
    expect(xy(frames.at(-1)!)).toEqual([1200 - h, 40 - h]);
    expect(xy(frames[2])).toEqual([750 - h, 320 - h]); // ঠিক মাঝপথে — উপরে ঘুরে যায় না
    expect(frames.at(-1)!.offset).toBe(1);
  });

  it("স্ক্রিনে দেখা যাওয়া প্রথম cart বাছে", () => {
    const vp = { width: 1000, height: 800 };
    const hidden = { left: 0, top: 0, width: 0, height: 0 };
    const off = { left: 10, top: -100, width: 40, height: 40 };
    const ok = { left: 900, top: 400, width: 80, height: 120 };
    expect(pickTarget([hidden, off, ok], vp)).toBe(2);
    expect(pickTarget([ok, { ...ok, left: 10 }], vp)).toBe(0);
    expect(pickTarget([null, hidden], vp)).toBe(-1);
    expect(center(ok)).toEqual({ x: 940, y: 460 });
  });

  it("header, পাশের cart আর মোবাইলের বারে target আছে; layout এ CartFly বসানো", () => {
    expect(read("src/components/layout/Header/MinHeader.tsx")).toMatch(/className="mm-cartbtn"\s+data-cart-target/);
    expect(read("src/components/shared/FloatingCartButton.tsx").match(/data-cart-target/g)).toHaveLength(2);
    expect(read("src/app/(main)/layout.tsx")).toMatch(/<CartFly \/>/);
    expect(read("src/app/globals.css")).toMatch(/\.mm-fly \{[^}]*pointer-events: none/);
  });
});
