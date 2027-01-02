// Deals section: বামে banner, ডানে ২ কলামে ৪টা product; mobile এ এক কলাম
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "..");
const css = readFileSync(path.join(root, "src/app/globals.css"), "utf8");
const sections = readFileSync(path.join(root, "src/components/home/sections/HomeSections.tsx"), "utf8");
const deals = readFileSync(path.join(root, "src/components/home/sections/DealsSection.tsx"), "utf8");

const rule = (selector: string) => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`${escaped}\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? "";
};

describe("deals section", () => {
  it("HomeSections deals type render করে", () => {
    expect(sections).toMatch(/case "deals":\s*return <DealsSection/);
  });

  it("banner আর product পাশাপাশি, product ২ কলামে", () => {
    expect(rule(".mm-deals")).toMatch(/grid-template-columns/);
    expect(rule(".mm-deals-products")).toMatch(/repeat\(2/);
  });

  it("product card পাশাপাশি (row) layout পায়", () => {
    expect(deals).toMatch(/layout="row"/);
    expect(rule(".mm-pcard.mm-pcard-row")).toMatch(/flex-direction:\s*row/);
    // ছবি ৫০, লেখা ৫০
    expect(rule(".mm-pcard-row .mm-pimg")).toMatch(/flex:\s*0 0 50%/);
    expect(rule(".mm-pcard-row .mm-pbody")).toMatch(/flex:\s*0 0 50%/);
  });

  it("link ছাড়া banner এ Shop now দেখায় না", () => {
    expect(deals).toMatch(/\.link\s*&&[\s\S]{0,80}mm-deal-cta/);
  });
});
