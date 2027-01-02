// Home category: tile এর মাপ list এর দৈর্ঘ্যের উপর নির্ভর করে না (আগে ২টা category হলে
// প্রতিটা অর্ধেক পাতা জুড়ে বিশাল হতো); কম হলে মাঝখানে, বেশি হলে slide
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "..");
const css = readFileSync(path.join(root, "src/app/globals.css"), "utf8");
const grid = readFileSync(path.join(root, "src/components/home/sections/CategoryGrid.tsx"), "utf8");

describe("home category rail", () => {
  it("কলাম সংখ্যা category এর সংখ্যা থেকে আসে না", () => {
    expect(grid).not.toMatch(/--mm-cols|list\.length,\s*10/);
    expect(grid).toContain('className="mm-prow mm-crow"');
    expect(grid).toContain('className="mm-cgrid"');
    expect(css).toContain(".mm-cgrid, .mm-prow.mm-crow { --per: 12; --gap: 16px; }");
  });

  it("mobile এ এক লাইনে ৩টা", () => {
    expect(css).toContain("@media (max-width: 700px) { .mm-cgrid, .mm-prow.mm-crow { --per: 3;");
  });

  it("slider শুধু dashboard থেকে চালু থাকলে", () => {
    expect(grid).toMatch(/section\.slider \?/);
    expect(css).toContain(".mm-cgrid { display: flex; flex-wrap: wrap; justify-content: center;");
  });

  it("কম category মাঝখানে থাকে", () => {
    expect(css).toContain(".mm-crow .mm-prow-track > :first-child { margin-left: auto; }");
    expect(css).toContain(".mm-crow .mm-prow-track > :last-child { margin-right: auto; }");
  });

  it("mobile এ product এর 2-কলাম grid নিয়ম category তে লাগে না (slide থাকে)", () => {
    expect(css).toContain(".mm-prow:not(.mm-prow-compact):not(.mm-crow) .mm-prow-track { display: grid;");
  });

  it("product card গুলো সারিতে সমান উচ্চতা, নাম সবসময় দুই লাইনের জায়গা নেয়", () => {
    const card = readFileSync(path.join(root, "src/components/shared/ProductCard.tsx"), "utf8");
    expect(css).toContain(".mm-prow-track > .mm-pcard { height: auto; align-self: stretch; }");
    expect(card).toContain('minHeight: "2.8em"');
  });
});
