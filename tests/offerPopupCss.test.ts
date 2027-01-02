// Offer popup এর class অন্য কোনো section এর CSS এর সাথে মিলে গেলে popup overlay না হয়ে
// page এর নিচে বসে যায় (আগে ".mm-offer" home এর Offers card এর সাথে মিলে গিয়েছিল)
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "..");
const css = readFileSync(path.join(root, "src/app/globals.css"), "utf8");
const popup = readFileSync(path.join(root, "src/components/shared/OfferPopup.tsx"), "utf8");

describe("offer popup CSS", () => {
  it("popup overlay এর class এ position বদলানোর কোনো নিয়ম নেই", () => {
    const overlayClass = /className="mm-overlay ([\w-]+)"/.exec(popup)?.[1];
    expect(overlayClass).toBe("mm-popup");
    const rules = css.match(new RegExp(`\\.${overlayClass}(?![\\w-])[^{]*\\{[^}]*\\}`, "g")) ?? [];
    expect(rules.length).toBeGreaterThan(0);
    for (const rule of rules) expect(rule).not.toMatch(/position\s*:/);
  });

  it("home এর Offers card এর class popup এ ব্যবহার হয় না", () => {
    const classes = [...popup.matchAll(/className="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/));
    expect(classes).not.toContain("mm-offer");
  });
});
